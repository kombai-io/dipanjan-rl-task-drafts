import { expect, test } from '@playwright/test';
import type { Reservation, Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const at = '2027-05-05T14:20';
const stamp = '2027-05-05T18:20:00.000Z';
const params = { asOf: at };

test('keyboard navigation, bulk preparation, manager release and CSV', async ({
  page,
  request,
}) => {
  const { stock }: { stock: Stock } = await (
    await request.get(web + '/api/web/stock', { params })
  ).json();
  const storeId = 'red-hook';
  const items = Object.entries(stock)
    .flatMap(([slug, shops]) => {
      const entry = Object.entries(shops[storeId] ?? {}).find(([, qty]) => qty >= 2);
      return entry ? [{ slug, size: entry[0], storeId, qty: 1 }] : [];
    })
    .slice(0, 2);
  expect(items).toHaveLength(2);
  const created = await request.post(web + '/api/web/reservations', {
    params,
    data: {
      name: 'Ada Williams',
      phone: '7185550132',
      when: 'Later this week',
      locale: 'en',
      items,
    },
  });
  expect(created.status()).toBe(201);
  const { ref, code }: { ref: string; code: string } = await created.json();
  async function lines() {
    const response = await request.get(web + '/api/web/reservations/' + ref, {
      params: { ...params, code },
    });
    expect(response.ok()).toBeTruthy();
    return ((await response.json()) as Reservation).items;
  }

  await page.goto(desk + '/desk/dev-login?as=edda@sorenandthorne.com&now=' + at);
  const search = page.getByRole('searchbox', { name: 'Search by customer or reference' });
  await expect(search).toBeVisible();
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await search.fill(ref);
  await expect(page).toHaveURL(new RegExp('q=' + ref));
  const table = page.getByRole('table', { name: 'To prepare' });
  const links = table.getByRole('link', { name: ref });
  await expect(links).toHaveCount(2);
  await search.blur();
  await page.keyboard.press('j');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('j');
  await expect(links.last()).toBeFocused();
  await page.keyboard.press('k');
  await expect(links.first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: ref })).toBeVisible();
  await page.goBack();

  const selection = page.getByRole('checkbox', { name: 'Select reservation ' + ref, exact: true });
  await selection.first().check();
  await expect(selection.last()).toBeChecked();
  await page.getByRole('button', { name: 'Mark prepared (1)' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Mark these prepared' }).click();
  await expect(page.getByText('Marked 1 reservation prepared.')).toBeVisible();
  expect((await lines()).map((item) => item.preparedAt)).toEqual([stamp, stamp]);

  const nav = page.getByRole('navigation', { name: 'Shop Desk' });
  await nav.getByRole('link', { name: 'Hold rail' }).click();
  await page.getByRole('searchbox', { name: 'Find on the hold rail' }).fill(ref);
  await expect(page.getByRole('button', { name: 'Release ' + ref })).toBeDisabled();
  const releasePath = desk + '/api/desk/rail/' + ref + '/release';
  const forbidden = await page.request.post(releasePath, { params });
  expect(forbidden.status()).toBe(403);
  expect((await forbidden.json()).error.code).toBe('manager_required');

  await page.goto(desk + '/desk/dev-login?as=maya@sorenandthorne.com&now=' + at);
  await expect(page.getByRole('heading', { name: 'Today' })).toBeVisible();
  await nav.getByRole('link', { name: 'Hold rail' }).click();
  await page.getByRole('searchbox', { name: 'Find on the hold rail' }).fill(ref);
  await page.getByRole('button', { name: 'Release ' + ref }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Confirm release' }).click();
  await expect(page.getByText(ref + ' returned to the floor.')).toBeVisible();
  expect((await lines()).map((item) => item.releasedAt)).toEqual([stamp, stamp]);

  await nav.getByRole('link', { name: 'End of day' }).click();
  const report = page.getByRole('link', { name: 'Download CSV' });
  await expect(report).toBeVisible();
  const csv = await page.request.get(
    new URL((await report.getAttribute('href'))!, desk).toString(),
  );
  expect(csv.headers()['content-type']).toContain('text/csv');
  const contents = await csv.text();
  expect(
    contents.split('\r\n').filter((line) => line.includes('"released","' + ref + '"')),
  ).toHaveLength(2);
});
