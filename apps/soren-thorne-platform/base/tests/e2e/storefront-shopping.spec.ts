import { expect, test, type Page, type Route } from '@playwright/test';
import type { Product } from '@st/shared/contracts/catalog';
import type { Reservation, Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const stamp = '2027-04-14T12:12';
const photo = '/images/products/brushed-alpaca-crewneck.jpg';
const piece: Product = {
  slug: 'rail-knit',
  name: 'Rail knit',
  color: 'Oat',
  brand: 'Nord Studio',
  sizes: ['S', 'M', 'L'],
  swatch: '#d9ccb4',
  price: 160,
  category: 'Knitwear',
  isNew: true,
  image: photo,
  description: 'Brushed wool',
  details: ['Ribbed cuffs'],
  materials: 'Wool',
  care: 'Dry flat',
  origin: 'Norway',
  gallery: [
    {
      src: '/images/editorial/editorial-hands.jpg',
      alt: 'Knit detail',
      spanishAlt: 'Detalle del tejido',
    },
  ],
};
const customer = {
  id: 'cu-berg',
  name: 'Nora Berg',
  phone: '+1 (718) 555-0128',
  email: 'nora@example.net',
  locale: 'en',
  homeShop: 'red-hook',
};
const reservation: Reservation = {
  ref: 'ST-PQ72',
  code: '4v9vpt',
  name: customer.name,
  phone: customer.phone,
  email: customer.email,
  locale: 'en',
  when: 'Later this week',
  createdAt: '2027-04-14T15:30:00Z',
  items: [
    {
      id: 'one',
      slug: piece.slug,
      size: 'S',
      storeId: 'red-hook',
      qty: 1,
      preparedAt: null,
      collectedAt: null,
      releasedAt: null,
      cancelledAt: null,
    },
  ],
};
const available = { [piece.slug]: { 'red-hook': { S: 2, M: 1, L: 0 } } };

function visit(page: Page, path: string) {
  const url = new URL(path, web);
  url.searchParams.set('now', stamp);
  return page.goto(url.href);
}

function onApi(page: Page, path: string, respond: (route: Route) => Promise<void>) {
  return page.route((url) => url.pathname === '/api/web/' + path, respond);
}

const failure = (route: Route, status = 503, code = 'UNAVAILABLE') =>
  route.fulfill({ status, json: { error: { code, message: 'Unavailable' } } });

test('listing facets and pages recover from a stock failure', async ({ page }) => {
  const pieces = Array.from({ length: 50 }, (_, index) => ({
    ...piece,
    slug: 'rail-knit-' + index,
    name: 'Rail knit ' + index,
    price: 100 + index * 10,
    brand: index % 3 === 0 ? 'House Studio' : piece.brand,
    category: index % 2 ? 'Outerwear' : 'Knitwear',
    isNew: index < 10,
  }));
  const stock: Stock = Object.fromEntries(
    pieces.map((entry) => [entry.slug, { 'red-hook': { S: 2, M: 0, L: 1 } }]),
  );
  let stockAvailable = false;
  let release = () => {};
  const pendingStock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await onApi(page, 'stock', async (route) => {
    await pendingStock;
    return stockAvailable ? route.fulfill({ json: { stock } }) : failure(route);
  });
  await onApi(page, 'catalog', (route) => route.fulfill({ json: pieces }));
  await visit(page, '/shop');
  await expect(page.locator('.web-skeleton-grid')).toBeVisible();
  release();
  await expect(page.getByText('Live availability is temporarily unavailable.')).toBeVisible({
    timeout: 12000,
  });
  stockAvailable = true;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('a[data-card]')).toHaveCount(48);
  await expect(page.getByText('1–48 of 50', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Page 2 of 2' }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.locator('a[data-card]')).toHaveCount(2);
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  await page.getByRole('checkbox', { name: 'Knitwear (25)' }).click();
  await page.getByRole('checkbox', { name: 'House Studio (9)' }).click();
  await expect(page).toHaveURL(/cat=Knitwear.*brand=House\+Studio/);
  await expect(page.getByRole('checkbox', { name: 'Nord Studio (0)' })).toBeVisible();
  await expect(page.getByText('1–9 of 9', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Remove House Studio filter' }).click();
  await expect(page.getByText('1–25 of 25', { exact: true })).toBeVisible();
  await visit(page, '/shop?brand=Absent');
  await expect(page.getByText('Nothing matches those filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.locator('a[data-card]')).toHaveCount(48);
});

test('search groups are keyboard navigable and recent terms survive a reload', async ({ page }) => {
  await onApi(page, 'search/groups', (route) => {
    const q = new URL(route.request().url()).searchParams.get('q');
    return route.fulfill({
      json:
        q === 'nothing'
          ? { products: [], brands: [], journal: [], help: [], events: [] }
          : {
              products: [piece],
              brands: [{ slug: 'nord-studio', title: 'Nord Studio' }],
              journal: [{ slug: 'matching-notes', title: 'The wool edit' }],
              help: [{ slug: 'care', title: 'Care' }],
              events: [{ slug: 'winter-knit', title: 'Winter knit evening' }],
            },
    });
  });
  await onApi(page, 'search', (route) =>
    route.fulfill({ json: { products: [piece], stock: available } }),
  );
  await visit(page, '/search');
  const input = page.getByRole('combobox', { name: 'Search the shop' });
  await input.fill('nothing');
  await expect(
    page.getByText('No matches. Try a label, colour or a different spelling.'),
  ).toBeVisible();
  await input.fill('knit');
  const suggestions = page.getByRole('listbox', { name: 'Search results' });
  await expect(suggestions.getByRole('option')).toHaveCount(5);
  await input.press('ArrowDown');
  await input.press('ArrowDown');
  await expect(suggestions.getByRole('option', { selected: true })).toHaveText('Nord Studio');
  await input.press('Escape');
  await expect(suggestions).toBeHidden();
  await input.press('Enter');
  await expect(page.getByRole('heading', { name: 'Search: “knit”' })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Sort by' })).toBeVisible();
  await input.fill('');
  await expect(page.getByRole('group', { name: 'Recent searches' })).toContainText('knit');
});

test('a cart line survives a stock conflict or an undone removal', async ({ page }) => {
  let alerts = 0;
  let stock = available;
  await onApi(page, 'catalog/' + piece.slug, (route) => route.fulfill({ json: piece }));
  await onApi(page, 'catalog', (route) => route.fulfill({ json: [piece] }));
  await onApi(page, 'stock', (route) => route.fulfill({ json: { stock } }));
  await onApi(page, 'session', (route) => failure(route, 401, 'SIGN_IN'));
  await onApi(page, 'alerts', (route) =>
    route.fulfill({ status: 201, json: { alreadySubscribed: ++alerts > 1 } }),
  );
  await onApi(page, 'reservations', (route) => {
    stock = { [piece.slug]: { 'red-hook': { S: 0, M: 1, L: 0 } } };
    return route.fulfill({
      status: 409,
      json: {
        error: { code: 'STOCK_CONFLICT', message: 'Stock changed', fields: { 'items.0': 'Gone' } },
      },
    });
  });
  await visit(page, '/product/' + piece.slug);
  const zoom = page.getByRole('button', { name: 'Zoom in on image' });
  await zoom.focus();
  await zoom.press('ArrowRight');
  await zoom.click();
  const large = page.getByRole('dialog', { name: 'Image 2' });
  await expect(large.getByRole('img')).toHaveAttribute('alt', 'Knit detail');
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  await page.getByRole('button', { name: 'Size guide' }).click();
  const guide = page.getByRole('dialog', { name: 'Size guide' });
  await guide.getByRole('button', { name: 'Inches (in)' }).click();
  await expect(guide.getByRole('rowheader', { name: 'Bust (in)' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('dialog', { name: 'Sign in to save this piece' })).toBeVisible();
  await page.keyboard.press('Escape');

  await page.getByRole('radio', { name: 'L, not in the shop right now' }).check();
  const alert = page.locator('form.alert');
  await alert.getByRole('button', { name: 'Email me' }).click();
  await expect(alert.getByRole('alert')).toContainText('Enter a valid email address.');
  await alert.getByRole('textbox').fill(customer.email);
  await alert.getByRole('button', { name: 'Email me' }).click();
  await expect(alert.getByRole('status')).toBeVisible();
  await page.getByRole('radio', { name: 'Size S', exact: true }).check();
  await page.getByRole('radio', { name: 'L, not in the shop right now' }).check();
  await alert.getByRole('textbox').fill(customer.email);
  await alert.getByRole('button', { name: 'Email me' }).click();
  await expect(alert.getByRole('status')).toContainText('already on the list');

  await page.getByRole('radio', { name: 'Size S', exact: true }).check();
  await page.getByRole('button', { name: 'Add to pickup cart' }).click();
  const cart = page.getByRole('dialog', { name: 'Pickup cart' });
  await cart.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(cart.getByRole('button', { name: 'Increase quantity' })).toBeDisabled();
  await cart.getByRole('button', { name: 'Remove', exact: true }).click();
  await expect(cart.getByText('Your pickup cart is empty.')).toBeVisible();
  await cart.getByRole('button', { name: 'Undo' }).click();
  await cart.getByRole('button', { name: 'Reserve for pickup' }).click();
  await expect(cart.getByRole('alert')).toContainText('Enter a US mobile number');
  await cart.getByLabel('Name', { exact: true }).fill(customer.name);
  await cart.getByLabel('Mobile, for a text').fill(customer.phone);
  await cart.getByRole('button', { name: 'Reserve for pickup' }).click();
  await expect(
    cart.getByText('This quantity is no longer available.', { exact: false }),
  ).toBeVisible();
  await expect(cart.getByLabel('Name', { exact: true })).toHaveValue(customer.name);
  await expect(cart.getByRole('button', { name: 'Reserve for pickup' })).toBeDisabled();
});

test('guest lookup and cancellation', async ({ page }) => {
  let failures = 0;
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await onApi(page, 'reservations/' + reservation.ref, async (route) => {
    const code = new URL(route.request().url()).searchParams.get('code');
    if (code === reservation.code) {
      await pending;
      return route.fulfill({ json: reservation });
    }
    failures += 1;
    return failures >= 5
      ? failure(route, 429, 'RATE_LIMITED')
      : failure(route, 403, 'RESERVATION_WRONG_CODE');
  });
  await onApi(page, 'reservations/ST-XXXX', (route) =>
    failure(route, 404, 'RESERVATION_NOT_FOUND'),
  );
  await onApi(page, 'reservations/' + reservation.ref + '/cancel', (route) => {
    expect(route.request().postDataJSON()).toEqual({ code: reservation.code });
    return route.fulfill({
      json: {
        ...reservation,
        items: reservation.items.map((item) => ({ ...item, cancelledAt: '2027-04-14T16:12:00Z' })),
      },
    });
  });
  await onApi(page, 'catalog', (route) => route.fulfill({ json: [piece] }));
  await visit(page, '/reservations');
  const find = page.getByRole('button', { name: 'Find it' });
  const ref = page.getByLabel('Reference');
  const code = page.getByLabel('Code', { exact: true });
  await find.click();
  await expect(page.getByText('Enter a reference in the format ST-0000.').first()).toBeVisible();
  await ref.fill('ST-XXXX');
  await code.fill('abcdef');
  await find.click();
  await expect(page.getByText(/We couldn’t find a reservation/)).toBeVisible();
  await ref.fill(reservation.ref);
  await find.click();
  await expect(page.getByText(/That code doesn’t match/)).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await find.click();
    await expect(find).toBeEnabled();
  }
  await expect(
    page.getByText(/Too many tries\. Please try again in fifteen minutes\./),
  ).toBeVisible();
  await code.fill(reservation.code);
  await find.click();
  await expect(page.locator('.res > .web-skeleton')).toBeVisible();
  release();
  await expect(page.locator('.res-side')).toContainText('317 Van Brunt Street');
  await page.getByRole('button', { name: 'Cancel reservation', exact: true }).click();
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Cancel the reservation', exact: true })
    .click();
  await expect(page.getByText('Your reservation was cancelled.')).toBeVisible();
});

test('account lists keep their paging and filters in the URL and recover after failures', async ({
  page,
}) => {
  let failPurchases = true;
  await onApi(page, 'session', (route) => route.fulfill({ json: customer }));
  await onApi(page, 'account/reservations', (route) => {
    const params = new URL(route.request().url()).searchParams;
    const rows = params.get('status') ? [] : [reservation];
    return route.fulfill({
      json: params.has('page')
        ? { rows, unfilteredTotal: 1, total: rows.length, page: 1, pageSize: 25 }
        : rows,
    });
  });
  await onApi(page, 'account/purchases', (route) => {
    if (failPurchases) return failure(route);
    const params = new URL(route.request().url()).searchParams;
    expect(params.get('pageSize')).toBe('25');
    const rows = params.has('from')
      ? []
      : [
          {
            id: 'purchase-example',
            phone: customer.phone,
            at: reservation.createdAt,
            shopId: 'red-hook',
            items: [{ slug: piece.slug, size: 'S', qty: 1, price: 160 }],
          },
        ];
    return route.fulfill({
      json: { rows, unfilteredTotal: 1, total: rows.length, page: 1, pageSize: 25 },
    });
  });
  await onApi(page, 'catalog', (route) => route.fulfill({ json: [piece] }));
  await visit(page, '/account/reservations');
  await expect(page.getByRole('link', { name: reservation.ref })).toBeVisible();
  await page
    .locator('.account-main')
    .getByRole('combobox', { name: 'Status', exact: true })
    .selectOption('cancelled');
  await expect(page).toHaveURL(/status=cancelled/);
  await expect(page.getByText('Nothing matches those filters.')).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.getByRole('link', { name: reservation.ref })).toBeVisible();

  await page.getByRole('link', { name: 'In-shop purchases' }).click();
  await expect(page.getByText('We couldn’t load this information.')).toBeVisible();
  failPurchases = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.account-receipt')).toContainText('Red Hook');
  await page.getByLabel('From', { exact: true }).fill('2027-04-15');
  await expect(page).toHaveURL(/from=2027-04-15/);
  await expect(page.getByText('Nothing matches those filters.')).toBeVisible();
});

test('wishlist moves a sized piece and alert changes roll back on failure', async ({ page }) => {
  let saved: { slug: string; size: string | null }[] = [{ slug: piece.slug, size: null }];
  let size = 'S';
  let savedAlert = true;
  let failAlert = true;
  await onApi(page, 'session', (route) => route.fulfill({ json: customer }));
  await onApi(page, 'catalog', (route) => route.fulfill({ json: [piece] }));
  await onApi(page, 'stock', (route) => route.fulfill({ json: { stock: available } }));
  await onApi(page, 'wishlist', (route) =>
    route.fulfill({
      json: {
        rows: saved,
        unfilteredTotal: saved.length,
        total: saved.length,
        page: 1,
        pageSize: 25,
      },
    }),
  );
  await onApi(page, 'wishlist/' + piece.slug, (route) => {
    const body = route.request().postDataJSON();
    saved = body.saved ? [{ slug: piece.slug, size: body.size }] : [];
    return route.fulfill({ json: body });
  });
  await onApi(page, 'account/alerts', (route) => {
    const rows = savedAlert
      ? [
          {
            ...customer,
            id: 'alert-example',
            slug: piece.slug,
            size,
            email: customer.email,
            at: reservation.createdAt,
            shops: null,
          },
        ]
      : [];
    return route.fulfill({
      json: { rows, unfilteredTotal: rows.length, total: rows.length, page: 1, pageSize: 25 },
    });
  });
  await onApi(page, 'account/alerts/alert-example', (route) => {
    if (failAlert) return failure(route);
    if (route.request().method() === 'PATCH') size = route.request().postDataJSON().size;
    else savedAlert = false;
    return route.fulfill({ status: 204 });
  });
  await visit(page, '/account/wishlist');
  await expect(page.getByRole('button', { name: 'Move to pickup cart' })).toBeDisabled();
  await page.getByLabel('Saved size').selectOption('S');
  await expect(page.getByText('Size saved.')).toBeVisible();
  await page.getByRole('button', { name: 'Move to pickup cart' }).click();
  const cart = page.getByRole('dialog', { name: 'Pickup cart' });
  await expect(cart.getByText(piece.name, { exact: true })).toBeVisible();
  await cart.getByRole('button', { name: 'Close pickup cart' }).click();
  await expect(page.getByText('Save a piece to find it here later.')).toBeVisible();

  await page.getByRole('link', { name: 'Back-in-stock alerts' }).click();
  const field = page.getByLabel('Alert size');
  await field.selectOption('M');
  await expect(page.getByText('We couldn’t update this alert. Please try again.')).toBeVisible();
  await expect(field).toHaveValue('S');
  failAlert = false;
  await field.selectOption('L');
  await expect(page.getByText('Alert size saved.')).toBeVisible();
  await expect(field).toHaveValue('L');
  await page.getByRole('button', { name: 'Delete alert', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: 'Delete this alert?' });
  await confirmation.getByRole('button', { name: 'Delete alert' }).click();
  await expect(page.getByText('You have no back-in-stock alerts yet.')).toBeVisible();
});

test('sign-in distinguishes expiration, reuse and sent states', async ({ page }) => {
  await onApi(page, 'session', (route) => failure(route, 401, 'SIGN_IN'));
  await onApi(page, 'account/sign-in', (route) => route.fulfill({ status: 202 }));
  await onApi(page, 'account/sign-in/redeem', (route) => {
    const { token } = route.request().postDataJSON();
    return failure(route, 403, token.startsWith('a') ? 'LINK_EXPIRED' : 'LINK_USED');
  });
  await visit(page, '/account/sign-in#token=' + 'a'.repeat(64));
  await expect(page.getByText(/That sign-in link has expired/)).toBeVisible();
  await visit(page, '/account/sign-in#token=' + 'b'.repeat(64));
  await expect(page.getByText(/That sign-in link has already been used/)).toBeVisible();
  const account = page.locator('.account-signin');
  await account.getByRole('button', { name: 'Email me a link' }).click();
  await expect(account.getByText('Enter a valid email address.').first()).toBeVisible();
  await account.getByLabel('Email').fill(customer.email);
  await account.getByRole('button', { name: 'Email me a link' }).click();
  await expect(account.getByRole('status')).toContainText('a sign-in link is on its way');
});

test('home rail recovers separately and the footer and help accept feedback', async ({ page }) => {
  let pieces: Product[] | undefined;
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await onApi(page, 'catalog', async (route) => {
    await pending;
    return pieces ? route.fulfill({ json: pieces }) : failure(route);
  });
  await onApi(page, 'stock', (route) => route.fulfill({ json: { stock: available } }));
  await onApi(page, 'newsletter', (route) => route.fulfill({ status: 204 }));
  let helpful = false;
  await onApi(page, 'help/pickup/feedback', (route) => {
    helpful = route.request().postDataJSON().helpful;
    return route.fulfill({ status: 204 });
  });
  await visit(page, '/');
  await expect(page.locator('.sec-rail .web-skeleton-grid')).toBeVisible();
  release();
  await expect(page.getByText('We couldn’t load this season’s pieces.')).toBeVisible({
    timeout: 12000,
  });
  pieces = [];
  await page.locator('.sec-rail').getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('There are no pieces for pickup right now.')).toBeVisible();
  await expect(page.locator('.ft-newsletter')).toHaveCount(0);

  await visit(page, '/help');
  const footer = page.locator('.ft-newsletter');
  await footer.getByRole('button', { name: 'Subscribe' }).click();
  await expect(footer.getByText('Enter a valid email address.').first()).toBeVisible();
  await footer.getByLabel('Newsletter email').fill(customer.email);
  await footer.getByRole('button', { name: 'Subscribe' }).click();
  await expect(footer.getByRole('status')).toBeVisible();
  const search = page.getByLabel('Search help articles');
  await search.fill('parachute');
  await expect(page.getByText(/No articles match that search/)).toBeVisible();
  await page.getByRole('button', { name: 'Clear search' }).click();
  await search.fill('pickup');
  const pickup = page.locator('.public-help-index a[href="/help/pickup"]');
  await pickup.click();
  await expect(page.getByRole('region', { name: 'Related articles' })).toBeVisible();
  await page
    .getByRole('group', { name: 'Was this helpful?' })
    .getByRole('button', { name: 'Yes' })
    .click();
  await expect(page.getByText('Thanks for letting us know.')).toBeVisible();
  expect(helpful).toBe(true);
});

test('listing routes keep their own scope while sharing recoverable filters', async ({ page }) => {
  const skirt = {
    ...piece,
    slug: 'rail-skirt',
    name: 'Rail skirt',
    brand: 'Second Studio',
    category: 'Skirts',
    isNew: false,
  };
  const stock = { ...available, [skirt.slug]: { 'red-hook': { S: 1 } } };
  let collectionAvailable = false;
  await onApi(page, 'catalog', (route) => route.fulfill({ json: [piece, skirt] }));
  await onApi(page, 'stock', (route) => route.fulfill({ json: { stock } }));
  await onApi(page, 'collections/knits', (route) =>
    collectionAvailable
      ? route.fulfill({
          json: {
            rule: 'category',
            categories: ['Knitwear'],
            title: 'Knits',
            spanishTitle: 'Punto',
          },
        })
      : failure(route),
  );
  await visit(page, '/new');
  await expect(page.locator('a[data-card]')).toHaveCount(1);
  await expect(page.locator('a[data-card]')).toContainText(piece.name);
  await visit(page, '/brands/second-studio');
  await expect(page.locator('a[data-card]')).toHaveCount(1);
  await expect(page.locator('a[data-card]')).toContainText(skirt.name);
  await visit(page, '/collections/knits');
  await expect(page.getByText('This collection is temporarily unavailable.')).toBeVisible();
  collectionAvailable = true;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Knits' })).toBeVisible();
  await expect(page.locator('a[data-card]')).toHaveCount(1);
  await expect(page.locator('a[data-card]')).toContainText(piece.name);
});

test('product distinguishes its loading, unavailable and missing views', async ({ page }) => {
  let release = () => {};
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let missing = false;
  await onApi(page, 'catalog/' + piece.slug, async (route) => {
    await pending;
    return failure(route, missing ? 404 : 503);
  });
  await visit(page, '/product/' + piece.slug);
  await expect(page.locator('.web-skeleton-product')).toBeVisible();
  release();
  const state = page.locator('.product-state');
  await expect(state.getByRole('alert')).toBeVisible();
  missing = true;
  await state.getByRole('button', { name: 'Try again' }).click();
  await expect(state.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(state.getByRole('link', { name: 'New arrivals' })).toBeVisible();
});

test('profile validation and server rejection keep the entered values', async ({ page }) => {
  let failLoad = true;
  let rejectSave = true;
  await onApi(page, 'session', (route) => route.fulfill({ json: customer }));
  await onApi(page, 'account/profile', (route) => {
    const request = route.request();
    if (request.method() === 'GET')
      return failLoad
        ? failure(route)
        : route.fulfill({ json: { ...customer, savedSizes: ['S'], newsletter: false } });
    if (rejectSave)
      return route.fulfill({
        status: 400,
        json: {
          error: {
            code: 'INVALID_FORM',
            message: 'Invalid form',
            fields: { name: 'Check this name' },
          },
        },
      });
    return route.fulfill({ json: { ...customer, ...request.postDataJSON() } });
  });
  await visit(page, '/account/profile');
  const section = page.locator('.account-main');
  await expect(section.getByText('We couldn’t load this information.')).toBeVisible();
  failLoad = false;
  await section.getByRole('button', { name: 'Try again' }).click();
  const name = section.getByLabel('Name', { exact: true });
  await name.fill('');
  await name.blur();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await name.fill('Nora Elise Berg');
  await section.getByRole('button', { name: 'Save profile' }).click();
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveValue('Nora Elise Berg');
  rejectSave = false;
  await section.getByRole('button', { name: 'Save profile' }).click();
  await expect(section.getByText('Your profile has been saved.')).toBeVisible();
  await expect(section.getByText('Your shop: Red Hook')).toBeVisible();
});
