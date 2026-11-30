import { expect, test } from '@playwright/test';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const at = '2027-05-12T12:00';
const account = {
  id: 'cu-nora',
  name: 'Nora Ellis',
  phone: '7185550931',
  email: 'nora@example.net',
  locale: 'en',
  homeShop: 'red-hook',
};

test('a saved label size appears in the picker', async ({ page }) => {
  let note:
    { brand: string; name: string; size: string; note: string; changedAt: string } | undefined;
  await page.route(
    (url) => url.pathname === '/api/web/session',
    (route) => route.fulfill({ json: account }),
  );
  await page.route(
    (url) => url.pathname === '/api/web/account/sizes',
    (route) => {
      expect(new URL(route.request().url()).searchParams.get('asOf')).toBe(at);
      return route.fulfill({
        json: {
          rows: note ? [note] : [],
          total: note ? 1 : 0,
          unfilteredTotal: note ? 1 : 0,
          page: 1,
          pageSize: 25,
          labels: [{ id: 'nord-studio', name: 'Nord Studio', sizes: ['S', 'M'] }],
        },
      });
    },
  );
  await page.route(
    (url) => url.pathname === '/api/web/account/sizes/nord-studio',
    (route) => {
      if (route.request().method() === 'PUT') {
        note = {
          brand: 'nord-studio',
          name: 'Nord Studio',
          changedAt: '2027-05-12T16:00:00Z',
          ...route.request().postDataJSON(),
        };
        return route.fulfill({ json: note });
      }
      if (route.request().method() === 'DELETE') {
        note = undefined;
        return route.fulfill({ status: 204 });
      }
      return route.fulfill({ json: note ? { size: note.size } : null });
    },
  );
  await page.route(
    (url) => url.pathname === '/api/web/catalog/rail-knit',
    (route) =>
      route.fulfill({
        json: {
          slug: 'rail-knit',
          name: 'Rail knit',
          brand: 'Nord Studio',
          color: 'Ink',
          swatch: '#000',
          category: 'Knitwear',
          price: 100,
          isNew: false,
          sizes: ['S', 'M'],
          image: '/images/products/brushed-alpaca-crewneck.jpg',
          description: 'Wool.',
          details: [],
          materials: 'Wool',
          care: 'Dry flat',
          origin: 'Norway',
        },
      }),
  );
  await page.route(
    (url) => url.pathname === '/api/web/catalog',
    (route) => route.fulfill({ json: [] }),
  );
  await page.route(
    (url) => url.pathname === '/api/web/stock',
    (route) => route.fulfill({ json: { stock: { 'rail-knit': { 'red-hook': { S: 1, M: 2 } } } } }),
  );
  await page.route(
    (url) => url.pathname === '/api/web/wishlist',
    (route) => route.fulfill({ json: { slugs: [], items: [] } }),
  );
  await page.route(
    (url) => url.pathname === '/api/web/brands/nord-studio',
    (route) => route.fulfill({ status: 404 }),
  );
  await page.goto(web + '/account/sizes?now=' + at);
  await page.getByRole('button', { name: 'Save a brand size' }).click();
  const form = page.getByRole('dialog');
  await form.getByRole('button', { name: 'Save size' }).click();
  await expect(form.getByRole('alert')).toContainText('Choose a brand from the list.');
  await form.getByRole('combobox', { name: 'Brand' }).selectOption('nord-studio');
  await form.getByRole('combobox', { name: 'Size' }).selectOption('M');
  await form.getByRole('button', { name: 'Save size' }).click();
  await expect(page.getByText('Your size was saved.')).toBeVisible();
  await page.goto(web + '/product/rail-knit');
  await expect(page.getByText('You usually take M in this label.')).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Size M' })).not.toBeChecked();
  await page.goto(web + '/account/sizes');
  await page.getByRole('button', { name: 'Remove' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Remove' }).click();
  await expect(page.getByText('Your size was removed.')).toBeVisible();
  await expect(page.getByText('You haven’t saved any brand sizes yet.')).toBeVisible();
});
