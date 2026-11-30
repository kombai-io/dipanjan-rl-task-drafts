import { test, expect } from '@playwright/test';
import type { MediaSheet } from '@st/shared/contracts/media';
const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
test('a confirmed media replacement reaches both storefront languages and keeps its original', async ({
  page,
}) => {
  const asOf = '2027-07-11T14:00',
    params = { asOf },
    path = '/images/editorial/hero-coat.jpg';
  await page.goto(
    office +
      '/office/dev-login?' +
      new URLSearchParams({ as: 'sofie@sorenandthorne.com', now: asOf }),
  );
  await expect(page).toHaveURL(office + '/office');
  await page
    .getByRole('navigation', { name: 'Back office' })
    .getByRole('link', { name: 'Catalog', exact: true })
    .click();
  await page.getByRole('link', { name: 'Media library', exact: true }).click();
  await page.getByRole('button', { name: 'hero-coat.jpg', exact: true }).click();
  const url = office + '/api/office/work/media';
  const fetchRow = async () =>
    (
      (await (
        await page.request.get(url, { params: { ...params, q: 'hero-coat.jpg' } })
      ).json()) as MediaSheet
    ).rows.find((r) => r.path === path)!;
  const original = await fetchRow();
  const bytes = await (await page.request.get(web + path)).body();
  try {
    await page.getByLabel('English alternative text').fill('A doorway on the quay');
    await page.getByLabel('Spanish alternative text').fill('Una puerta en el muelle');
    await page
      .getByLabel('Photograph across all uses')
      .selectOption('/images/editorial/visit-shop.jpg');
    await page.getByLabel('Crop preset').selectOption('square');
    await page.getByRole('button', { name: 'Save photograph' }).click();
    await page.getByRole('button', { name: 'Replace across uses' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'Photograph updated.' })).toBeVisible();
    for (const [lang, alt] of [
      ['en', 'A doorway on the quay'],
      ['es', 'Una puerta en el muelle'],
    ]) {
      await page.goto(web + '/?' + new URLSearchParams({ now: asOf }));
      await page.locator('.ft-base select').selectOption(lang);
      const image = page.getByRole('img', { name: alt, exact: true }).first();
      await expect(image).toHaveAttribute('src', /media\/crop/);
      await expect
        .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
        .toBe(600);
    }
    expect(await (await page.request.get(web + path)).body()).toEqual(bytes);
  } finally {
    const row = await fetchRow();
    if (row.version !== original.version) {
      const response = await page.request.post(url, {
        params,
        data: { ...original, version: row.version },
      });
      expect(response.status()).toBe(200);
    }
  }
});
