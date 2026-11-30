import { expect, test, type Page } from '@playwright/test';
import type { Stock } from '@st/shared/types';

const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const at = '2027-07-15T12:10';
const eventDay = '2026-12-10T12:32';
const manager = 'maya@sorenandthorne.com';
const associate = 'edda@sorenandthorne.com';

async function signin(page: Page, email: string, when = at) {
  await page.goto(desk + '/desk/dev-login?' + new URLSearchParams({ as: email, now: when }));
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
}
const nav = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Shop Desk' }).getByRole('link', { name, exact: true });
async function api<T>(page: Page, path: string, when = at) {
  const response = await page.request.get(desk + path, { params: { asOf: when } });
  expect(response.ok()).toBe(true);
  return response.json() as Promise<T>;
}

test("a manager posts a blind count after an associate's receipt review", async ({ page }) => {
  await signin(page, associate);
  await nav(page, 'Deliveries').click();
  const deliveries = page.getByRole('table', { name: 'Expected deliveries' });
  await expect(deliveries.getByRole('row')).toHaveCount(3);
  await deliveries.getByRole('link').first().click();
  await expect(page.getByRole('heading', { name: 'Receive pieces' })).toBeVisible();
  const qty = page.getByRole('spinbutton', { name: /^Received quantity/ }).first();
  await qty.fill('0');
  await qty.blur();
  await expect(page.getByText(/variance exceeds two units/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Review receipt' })).toBeDisabled();

  await nav(page, 'Counts').click();
  await page.getByRole('link', { name: 'New count sheet' }).click();
  const sheet = page.getByRole('table', { name: 'Count sizes' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('columnheader', { name: 'Expected' })).toHaveCount(0);
  const data = await api<{ rows: { slug: string; size: string }[] }>(
    page,
    '/api/desk/counts/sheet?group=brand&sort=brand',
  );
  const first = data.rows[0];
  const { stock } = await api<{ stock: Stock }>(
    page,
    '/api/desk/stock?slug=' + encodeURIComponent(first.slug),
  );
  const onHand = stock[first.slug]['red-hook'][first.size];
  await sheet
    .getByRole('spinbutton')
    .first()
    .fill(String(onHand + 1));
  await page.getByRole('button', { name: 'Submit for variance review' }).click();
  await expect(page.getByRole('heading', { name: 'Variance review' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Approve count' })).toBeDisabled();
  await expect(
    page.getByRole('table', { name: 'Count variances' }).getByText('+1', { exact: true }),
  ).toBeVisible();
  const review = page.url();
  await signin(page, manager);
  await page.goto(review);
  await page.getByRole('button', { name: 'Approve count' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Approve and post' }).click();
  await expect(page.getByText('Stock count posted at Red Hook.')).toBeVisible();
  const after = await api<{ stock: Stock }>(
    page,
    '/api/desk/stock?slug=' + encodeURIComponent(first.slug),
  );
  expect(after.stock[first.slug]['red-hook'][first.size]).toBe(onHand + 1);
});

test('a manager prints a hold slip', async ({ page, request }) => {
  const stockResult = await request.get(web + '/api/web/stock', { params: { asOf: at } });
  expect(stockResult.ok()).toBe(true);
  const { stock }: { stock: Stock } = await stockResult.json();
  const storeId = 'red-hook';
  const items = Object.entries(stock)
    .flatMap(([slug, shops]) => {
      const entry = Object.entries(shops[storeId] ?? {}).find(([, qty]) => qty >= 2);
      return entry ? [{ slug, size: entry[0], storeId, qty: 1 }] : [];
    })
    .slice(0, 2);
  expect(items).toHaveLength(2);
  const created = await request.post(web + '/api/web/reservations', {
    params: { asOf: at },
    data: {
      name: 'Vera Taylor',
      phone: '7185550138',
      when: 'Later this week',
      locale: 'en',
      items,
    },
  });
  expect(created.status()).toBe(201);
  const { ref } = await created.json();
  await signin(page, manager);
  await page.goto(desk + '/desk/reservations/' + ref);
  await page.getByRole('link', { name: 'Print hold slip' }).click();
  await expect(page.getByRole('heading', { name: 'Vera Taylor' })).toBeVisible();
  await expect(
    page.getByRole('table', { name: 'Pieces for ' + ref }).locator('tbody tr'),
  ).toHaveCount(2);
  await expect(page.getByText('317 Van Brunt Street', { exact: false }).last()).toBeVisible();
  await expect(
    page.getByText('Pieces are held for 48 hours from when they’re ready.'),
  ).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(nav(page, 'Hold rail')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Vera Taylor' })).toBeVisible();
});

test('a voided gift card shows where it was issued', async ({ page }) => {
  await signin(page, associate);
  await nav(page, 'Gift cards').click();
  await page.getByRole('link', { name: 'Issue gift card', exact: true }).click();
  await page.getByLabel('Amount in dollars').fill('75.00');
  await page.getByLabel('Buyer name').fill('Anya Flores');
  await page.getByLabel('Recipient name').fill('Tess Young');
  await page.getByLabel('Gift message').fill('For your first Brooklyn winter.');
  await page.getByRole('button', { name: 'Review gift card' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Issue card' }).click();
  await expect(page.getByRole('heading', { name: 'A gift for Tess Young' })).toBeVisible();
  const number = page.url().split('/').at(-2)!;
  await page.getByRole('link', { name: 'Back to gift card' }).click();
  await expect(page.getByRole('button', { name: 'Void gift card' })).toBeDisabled();

  await nav(page, 'Issues').click();
  await page.getByRole('link', { name: 'Record an issue', exact: true }).first().click();
  await page.getByLabel('Issue title').fill('Bring the navy tag to the rail');
  await page.getByLabel('First note').fill('Morning shift can find it in the small drawer.');
  await page.getByRole('button', { name: 'Record issue' }).click();
  await expect(page.getByText('Counter issue recorded.')).toBeVisible();
  await page.getByLabel('Add a note').fill('The opening shift has the tag now.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Note saved.', { exact: true })).toBeVisible();

  await signin(page, manager);
  await page.goto(desk + '/desk/gift-cards/' + number);
  await expect(page.getByText('Red Hook', { exact: false }).last()).toBeVisible();
  await page.getByRole('button', { name: 'Void gift card' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm void' }).click();
  await expect(page.getByText('Gift card voided.')).toBeVisible();
  await expect(page.getByText('$0.00', { exact: true })).toBeVisible();
});

test("the door list shows today's events", async ({ page }) => {
  await signin(page, 'maya@sorenandthorne.com', eventDay);
  await nav(page, 'Events').click();
  const events = page.getByRole('table', { name: 'Events' });
  await expect(events.getByRole('link').first()).toBeVisible();
  await events.getByRole('link').first().click();
  await expect(page.getByText('Confirmed seats', { exact: true }).first()).toBeVisible();
  await signin(page, manager, '2026-12-11T12:32');
  await nav(page, 'Events').click();
  await expect(page.getByText('There are no events at this shop today.')).toBeVisible();
});
