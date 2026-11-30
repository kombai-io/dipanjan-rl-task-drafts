import { expect, test } from '@playwright/test';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const now = '2027-05-12T13:15';

test('journal pages and related notes keep the Spanish interface and the English body', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('st-language', 'es'));
  const posts = Array.from({ length: 15 }, (_, index) => ({
    slug: 'notes-' + index,
    title: 'Notes by the shop ' + index,
    body: ['A note from the shop.'],
    date: '2027-05-12',
    author: 'Sofie',
    summary: 'A short note.',
    image: '/images/editorial/visit-shop.jpg',
    alt: 'Shop',
    spanish: { title: 'Notas de la tienda ' + index, summary: 'Una nota breve.', alt: 'Tienda' },
  }));
  await page.route(
    (url) => url.pathname === '/api/web/journal',
    (route) => route.fulfill({ json: posts }),
  );
  await page.goto(web + '/journal?now=' + now);
  const index = page.locator('.public-journal-grid');
  await expect(index.getByRole('listitem')).toHaveCount(12);
  await page.getByRole('combobox', { name: 'Categoría' }).selectOption('style');
  await expect(page.getByText('No hay notas en esta categoría.')).toBeVisible();
  await page.getByRole('button', { name: 'Borrar filtros' }).click();
  await page.locator('.editorial-pager a').filter({ hasText: /^2$/ }).click();
  await expect(index.getByRole('listitem')).toHaveCount(3);
  await index.getByRole('link').first().click();
  await expect(page.locator('.public-body')).toHaveAttribute('lang', 'en');
  await expect(page.locator('.public-body')).toContainText('A note from the shop.');
  await expect(page.getByRole('region', { name: 'Más del diario' })).toBeVisible();
});

test('the programme recovers after a failed read', async ({ page }) => {
  const items = [
    {
      title: 'Denim fitting',
      note: 'Book a fitting.',
      date: '2027-06-10',
      time: '6pm',
      shopId: 'fort-greene',
    },
    {
      title: 'Wine tasting',
      note: 'Taste wines.',
      date: '2027-07-10',
      time: '6pm',
      shopId: 'red-hook',
    },
  ];
  let failed = true;
  await page.route(
    (url) => url.pathname === '/api/web/events',
    (route) =>
      failed
        ? route.fulfill({ status: 503, json: { error: { code: 'UNAVAILABLE', message: 'Retry' } } })
        : route.fulfill({ json: items }),
  );
  await page.goto(web + '/events?now=' + now);
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible({ timeout: 12000 });
  failed = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.locator('.public-event-list li')).toHaveCount(2);
  await page.getByRole('combobox', { name: 'Month' }).selectOption('2027-06');
  await page.getByRole('combobox', { name: 'Event type' }).selectOption('wine');
  await expect(page.getByText('No events match those filters.')).toBeVisible();
  await expect(page).toHaveURL(/kind=wine/);
  await page.getByRole('button', { name: 'Clear filters' }).click();
  await expect(page.locator('.public-event-list li')).toHaveCount(2);
  await page.goto(web + '/terms?now=' + now);
  await expect(
    page.getByRole('navigation', { name: 'On this page' }).getByRole('link'),
  ).toHaveCount(3);
  await page.goto(web + '/missing-page?now=' + now);
  await expect(page.getByRole('main').getByRole('link', { name: 'Help' })).toBeVisible();
});
