import { providerSecret, type ProviderMessage } from '@st/shared/contracts/provider';
import { expect, test } from '@playwright/test';
import type { Product } from '@st/shared/contracts/catalog';
import type { Reservation, Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const at = '2027-01-20T12:00';
const email = 'maeve.lindgren@example.net';
const asOf = '?asOf=' + at;

test('an emailed link opens the account and profile changes persist in Spanish', async ({
  page,
}) => {
  const messages = async (): Promise<ProviderMessage[]> => {
    const url = new URL('/v1/messages', 'http://127.0.0.1:' + (process.env.MESSAGING_PORT ?? 4200));
    url.searchParams.set('recipient', email);
    url.searchParams.set('asOf', '2027-01-20T18:00:00Z');
    const response = await page.request.get(url.href, {
      headers: { 'x-messaging-key': providerSecret() },
    });
    expect(response.ok()).toBe(true);
    return (await response.json()).rows;
  };
  const initial = new Set((await messages()).map((row) => row.id));
  await page.goto(web + '/account?now=' + at);
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByRole('button', { name: 'Email me a link' }).click();
  await expect(page.getByRole('status')).toHaveText(/a sign-in link is on its way/);

  let link: string | undefined;
  await expect
    .poll(async () => {
      const mail = (await messages()).find(
        (row) => !initial.has(row.id) && row.clientId.startsWith('account-link/'),
      );
      link = mail?.body.split('\n').at(-1);
      return Boolean(link);
    })
    .toBe(true);
  await page.goto(link!);
  await expect(page.getByRole('heading', { name: 'Hello, Maeve' })).toBeVisible();
  await expect(page).toHaveURL(web + '/account');

  const save = page.getByRole('button', { name: 'Save profile' });
  await page.getByRole('link', { name: 'Profile', exact: true }).click();
  const previous = await (await page.request.get(web + '/api/web/account/profile' + asOf)).json();
  try {
    await page.getByLabel('Saved sizes').fill('S, 38');
    await page.getByLabel('Language', { exact: true }).first().selectOption('es');
    await page.getByLabel('Email me the newsletter').check();
    await save.click();
    await expect(page.getByRole('status')).toHaveText('Guardamos tu perfil.');
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Tu cuenta' })).toBeVisible();
    await expect(page.getByLabel('Tallas guardadas')).toHaveValue('S, 38');
    await expect(page.getByLabel('Recibir el boletín por correo')).toBeChecked();
    await expect(page.getByText('Tu tienda: Red Hook', { exact: true })).toBeVisible();
  } finally {
    const restored = await page.request.patch(web + '/api/web/account/profile' + asOf, {
      data: previous,
    });
    expect(restored.ok()).toBe(true);
  }
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('heading', { name: 'Iniciar sesión' })).toBeVisible();
  await page.goto(link!);
  await expect(page.getByRole('alert')).toHaveText(/Ese enlace ya se usó/);
});

test('saved sizes and reservations appear in account activity', async ({ page }) => {
  await page.goto(
    web + '/account/dev-login?as=' + encodeURIComponent(email) + '&now=' + at + '&store=red-hook',
  );
  await expect(page.getByRole('heading', { name: 'Hello, Maeve' })).toBeVisible();
  const sidebar = page.getByRole('navigation', { name: 'Account navigation' });

  await sidebar.getByRole('link', { name: 'In-shop purchases' }).click();
  await expect(page.locator('.account-receipt').first()).toBeVisible();

  await sidebar.getByRole('link', { name: 'Back-in-stock alerts' }).click();
  await expect(page.locator('.account-list-row').first()).toContainText(/Size /);

  const catalog: Product[] = await (await page.request.get(web + '/api/web/catalog' + asOf)).json();
  const { stock }: { stock: Stock } = await (
    await page.request.get(web + '/api/web/stock' + asOf)
  ).json();
  const { slugs } = await (await page.request.get(web + '/api/web/wishlist' + asOf)).json();
  const product = catalog.find(
    (piece) =>
      !slugs.includes(piece.slug) &&
      piece.sizes.length > 1 &&
      piece.sizes.some((size) => (stock[piece.slug]?.['red-hook']?.[size] ?? 0) === 0),
  )!;
  expect(product).toBeDefined();
  const size = product.sizes.find(
    (value) => (stock[product.slug]?.['red-hook']?.[value] ?? 0) === 0,
  )!;
  await page.goto(web + '/product/' + product.slug);
  await page.locator('.pdp input[type=radio][value=' + JSON.stringify(size) + ']').check();
  await page.getByRole('button', { name: 'Save for later' }).click();
  await expect(page.getByRole('button', { name: 'Save for later' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.goto(web + '/account/wishlist');
  const piece = page
    .locator('.account-wishlist-row')
    .filter({ has: page.getByRole('link', { name: product.name, exact: true }) });
  await expect(piece.getByLabel('Saved size')).toHaveValue(size);
  await expect(piece).toContainText('Sold out');
  await piece.getByRole('button', { name: 'Remove ' + product.name }).click();
  await page
    .getByRole('dialog', { name: 'Remove this piece?' })
    .getByRole('button', { name: 'Remove', exact: true })
    .click();
  await expect(piece).toHaveCount(0);

  const storeId = 'red-hook';
  const items = Object.entries(stock)
    .flatMap(([slug, shops]) => {
      const entry = Object.entries(shops[storeId] ?? {}).find(([, qty]) => qty >= 2);
      return entry ? [{ slug, size: entry[0], storeId, qty: 1 }] : [];
    })
    .slice(0, 2);
  expect(items).toHaveLength(2);
  const profile = await (await page.request.get(web + '/api/web/account/profile' + asOf)).json();
  const create = await page.request.post(web + '/api/web/reservations' + asOf, {
    data: { ...profile, when: 'Later this week', items },
  });
  expect(create.ok()).toBe(true);
  const { ref, code } = await create.json();
  await page.goto(web + '/account');
  await expect(page.getByRole('link', { name: 'View reservation' })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Account navigation' })
    .getByRole('link', { name: 'Reservations', exact: true })
    .click();
  await page.getByRole('link', { name: ref }).click();
  await expect(page.getByRole('heading', { name: 'Reservation ' + ref })).toBeVisible();
  await expect(page.locator('.account-list-row')).toHaveCount(2);
  await expect(page.locator('.old-store-banner')).toContainText('317 Van Brunt Street');
  await page.getByRole('button', { name: 'Cancel reservation' }).click();
  await page.getByRole('button', { name: 'Yes, cancel' }).click();
  await expect(page.getByText('Your reservation was cancelled.')).toBeVisible();
  const lookup = await page.request.get(web + '/api/web/reservations/' + ref, {
    params: { code, asOf: at },
  });
  const row: Reservation = await lookup.json();
  expect(row.items).toHaveLength(2);
  expect(row.items.every((line) => line.cancelledAt)).toBe(true);
});
