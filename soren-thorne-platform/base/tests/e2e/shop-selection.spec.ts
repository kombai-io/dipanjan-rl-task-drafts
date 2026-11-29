import { test, expect } from '@playwright/test';

import type { Stock } from '@st/shared/types';
import type { Product } from '@st/shared/contracts/catalog';
import type { CartItem } from '../../apps/web/src/shop/cart';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';

test('the storefront remembers the selected shop', async ({ page }) => {
  await page.goto(web + '/?store=fort-greene&now=2026-11-19T11:30');
  await expect(page.locator('.hdr-loc')).toContainText('Fort Greene, Brooklyn');
  await expect(page.locator('.rail .card').first()).toBeVisible();
  await page.getByRole('button', { name: 'How pickup works' }).click();
  await expect(page.getByText('Try them on and pay in the shop.')).toBeVisible();
  await page.getByRole('button', { name: 'Open pickup cart' }).click();
  await expect(page.getByText('Your pickup cart is empty.')).toBeVisible();
  await page.getByRole('button', { name: 'Close pickup cart' }).click();
  await page.getByRole('link', { name: 'Gift cards', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Gift cards' })).toBeVisible();
  await expect(page.locator('.hdr-loc')).toContainText('Fort Greene');
  await page.getByRole('combobox', { name: 'Language' }).selectOption('es');
  await expect(page.getByRole('heading', { name: 'Tarjetas regalo' })).toBeVisible();
});

test('the drawer saves the chosen slot and its link opens the reservation', async ({
  page,
  request,
}) => {
  const at = '2027-01-15T11:30';
  const catalog: Product[] = await (await request.get(web + '/api/web/catalog?asOf=' + at)).json();
  const { stock }: { stock: Stock } = await (
    await request.get(web + '/api/web/stock?asOf=' + at)
  ).json();
  const storeId = 'red-hook';
  const product = catalog.find((piece) =>
    Object.values(stock[piece.slug]?.[storeId] ?? {}).some((qty) => qty > 0),
  )!;
  const size = Object.keys(stock[product.slug][storeId]).find(
    (key) => stock[product.slug][storeId][key] > 0,
  )!;
  await page.goto(web + '/?store=' + storeId + '&now=' + at);
  await expect(page.locator('.rail .card').first()).toBeVisible();
  await page.evaluate(
    (item) => {
      (window as Window & { stAddToCart(value: Omit<CartItem, 'qty'>): void }).stAddToCart(item);
    },
    { ...product, storeId, size },
  );
  const drawer = page.getByRole('dialog');
  await drawer.getByRole('radio', { name: /This week/ }).check();
  await drawer.getByLabel('Name', { exact: true }).fill('Alex Ward');
  await drawer.getByLabel('Mobile, for a text').fill('7185550134');
  await drawer.getByRole('button', { name: 'Reserve for pickup' }).click();
  await expect(drawer).toContainText(
    /Thanks, Alex\. 1 piece on hold for later this week, reference ST-/,
  );
  await drawer.getByRole('link', { name: 'Check your reservation' }).click();
  await expect(page.getByRole('heading', { name: 'Your reservation' })).toBeVisible();
  await expect(page.locator('.res-main')).toContainText(product.name);
  await expect(page.locator('.res-side')).toContainText('317 Van Brunt Street');
  const lookup = new URL(page.url());
  const reference = lookup.searchParams.get('ref')!;
  const code = lookup.searchParams.get('code')!;
  const record = await (
    await request.get(web + '/api/web/reservations/' + reference, { params: { code, asOf: at } })
  ).json();
  expect(record.when).toBe('Later this week');
  expect(record.items[0].storeId).toBe(storeId);
});

test('staff links open a session for the chosen app', async ({ page }) => {
  await page.goto(desk + '/desk/dev-login?as=maya@sorenandthorne.com&now=2026-11-19T11:30');
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Today’s queue' })).toBeVisible();
  await page.goto(office + '/office');
  await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
  await page.goto(office + '/office/dev-login?as=sofie@sorenandthorne.com&now=2026-11-19T11:30');
  await page
    .getByRole('navigation', { name: 'Back office' })
    .getByRole('link', { name: 'Catalog', exact: true })
    .click();
  await expect(page.getByRole('table', { name: 'Catalog' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Filter catalog' }).fill('Cashmere Gloves');
  const gloves = page
    .getByRole('row')
    .filter({ has: page.getByRole('cell', { name: 'Cashmere Gloves', exact: true }) });
  await expect(
    gloves.filter({ has: page.getByRole('cell', { name: 'Charcoal', exact: true }) }),
  ).toBeVisible();
});
