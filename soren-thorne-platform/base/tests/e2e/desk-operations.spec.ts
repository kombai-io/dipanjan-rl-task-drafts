import { expect, test } from '@playwright/test';
import type { Product } from '@st/shared/contracts/catalog';
import type { Reservation, Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const at = '2027-04-08T12:19';
const markTime = '2027-04-08T16:19:00.000Z';
const memberEmail = 'maeve.lindgren@example.net';
const memberPhone = '+1 (929) 555-0146';

test.use({ timezoneId: 'America/Los_Angeles' });

test('the counter prepares, releases and collects a reservation and reconciles the day', async ({
  page,
  request,
}) => {
  const params = { asOf: at };
  const [catalogResponse, stockResponse] = await Promise.all([
    request.get(web + '/api/web/catalog', { params }),
    request.get(web + '/api/web/stock', { params }),
  ]);
  expect(catalogResponse.ok()).toBe(true);
  expect(stockResponse.ok()).toBe(true);
  const pieces: Product[] = await catalogResponse.json();
  const { stock }: { stock: Stock } = await stockResponse.json();
  const storeId = 'red-hook';
  const items = Object.entries(stock)
    .flatMap(([slug, shops]) => {
      const entry = Object.entries(shops[storeId] ?? {}).find(([, qty]) => qty >= 2);
      return entry ? [{ slug, size: entry[0], storeId, qty: 1 }] : [];
    })
    .slice(0, 2);
  expect(items).toHaveLength(2);
  const reserve = async () => {
    const response = await request.post(web + '/api/web/reservations', {
      params,
      data: {
        name: 'Maeve Lindgren',
        phone: memberPhone,
        email: memberEmail,
        locale: 'en',
        when: 'Later this week',
        items,
      },
    });
    expect(response.status()).toBe(201);
    return response.json() as Promise<{ ref: string; code: string }>;
  };
  const released = await reserve();
  const collected = await reserve();
  const facts = async ({ ref, code }: { ref: string; code: string }): Promise<Reservation> => {
    const response = await request.get(web + '/api/web/reservations/' + ref, {
      params: { ...params, code },
    });
    expect(response.ok()).toBe(true);
    return response.json();
  };

  const clockErrors: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (url.pathname.startsWith('/api/') && url.searchParams.get('asOf') !== at)
      clockErrors.push(url.pathname);
  });
  await page.goto(desk + '/desk/dev-login?as=maya@sorenandthorne.com&now=' + at);
  await expect(page.getByRole('heading', { name: 'Today', exact: true })).toBeVisible();
  await expect(page.getByText('Red Hook, Brooklyn', { exact: true })).toBeVisible();
  await expect(page.getByText('Today 11am–7pm', { exact: true })).toBeVisible();
  const toPrepare = page.getByRole('table', { name: 'To prepare' });
  await expect(toPrepare.getByRole('link', { name: released.ref, exact: true })).toHaveCount(2);

  await toPrepare.getByRole('link', { name: released.ref, exact: true }).first().click();
  await expect(
    page.getByRole('table', { name: 'Reservation lines' }).locator('tbody tr'),
  ).toHaveCount(2);
  await page
    .getByLabel('Reservation actions')
    .getByRole('button', { name: 'Prepared', exact: true })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Mark prepared' }).click();
  await expect(page.getByText('Reservation marked prepared.')).toBeVisible();
  const prepared = await facts(released);
  expect(prepared.items.map((line) => line.preparedAt)).toEqual([markTime, markTime]);
  await page.getByLabel('Add a note').fill('Mend request is on the tag.');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Note saved.', { exact: true })).toBeVisible();
  await expect(
    page.locator('.desk-note-body').getByText('Mend request is on the tag.', { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByText('Mend request is on the tag.')).toBeVisible();

  const nav = page.getByRole('navigation', { name: 'Shop Desk' });
  await nav.getByRole('link', { name: 'Hold rail' }).click();
  const rail = page.getByRole('table', { name: /^Hold rail/ });
  const releasedRows = rail.getByRole('row').filter({ hasText: released.ref });
  await expect(releasedRows).toHaveCount(2);
  expect(
    await releasedRows
      .locator('time')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime'))),
  ).toEqual(['2027-04-10T18:19:00.000Z', '2027-04-10T18:19:00.000Z']);
  const times = await rail
    .locator('time')
    .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime')));
  expect(times).toEqual([...times].sort());

  await nav.getByRole('link', { name: 'Pick list' }).click();
  const picks = page.getByRole('table', { name: 'Pick list' });
  await expect(picks.getByRole('link', { name: released.ref, exact: true })).toHaveCount(2);
  await expect(picks.getByRole('link', { name: collected.ref, exact: true })).toHaveCount(2);
  await picks
    .getByRole('checkbox', { name: new RegExp('^Picked ' + released.ref) })
    .first()
    .check();
  await page.emulateMedia({ media: 'print' });
  await expect(nav).toBeHidden();
  await expect(page.getByRole('button', { name: 'Print pick list' })).toBeHidden();
  await expect(picks).toBeVisible();
  await expect(
    picks.getByRole('checkbox', { name: new RegExp('^Picked ' + released.ref) }).first(),
  ).toBeChecked();
  await page.emulateMedia({ media: 'screen' });

  await picks.getByRole('link', { name: released.ref, exact: true }).first().click();
  await page
    .getByLabel('Reservation actions')
    .getByRole('button', { name: 'Back to the floor', exact: true })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Return to the floor' }).click();
  await expect(page.getByText('Remaining pieces returned to the floor.')).toBeVisible();
  expect((await facts(released)).items.map((line) => line.releasedAt)).toEqual([
    markTime,
    markTime,
  ]);

  await nav.getByRole('link', { name: 'Customers' }).click();
  await page.getByRole('searchbox', { name: 'Mobile number, name or email' }).fill('929-555-0146');
  await page.getByRole('button', { name: 'Find customer' }).click();
  await page.getByRole('link', { name: 'Maeve Lindgren', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Maeve Lindgren' })).toBeVisible();
  await page.getByRole('link', { name: /^In-shop purchases/ }).click();
  await expect(page.getByRole('heading', { name: 'In-shop purchases' })).toBeVisible();
  await page.getByRole('link', { name: /^Reservations/ }).click();
  await page.getByRole('link', { name: collected.ref, exact: true }).click();
  await page
    .getByLabel('Reservation actions')
    .getByRole('button', { name: 'Collected', exact: true })
    .click();
  await page.getByRole('dialog').getByRole('button', { name: 'Mark collected' }).click();
  await expect(page.getByText('Reservation marked collected.')).toBeVisible();
  expect((await facts(collected)).items.map((line) => line.collectedAt)).toEqual([
    markTime,
    markTime,
  ]);

  await nav.getByRole('link', { name: 'Stock' }).click();
  const piece = pieces.find((row) => row.slug === items[0].slug)!;
  await expect(page.getByRole('table', { name: 'Stock by piece and size' })).toBeVisible();
  await page.getByRole('searchbox', { name: 'Piece name' }).fill(piece.name + ' ' + piece.color);
  await page.getByRole('button', { name: 'Search stock' }).click();
  const stockTable = page.getByRole('table', { name: piece.name + ' stock' });
  await expect(stockTable.getByRole('columnheader')).toHaveText(['Size', 'Red Hook']);
  await expect(stockTable.getByRole('rowheader')).toHaveText(piece.sizes);
  const allStock = await page.request.get(desk + '/api/desk/stock', {
    params: { ...params, slug: piece.slug },
  });
  const { stock: current }: { stock: Stock } = await allStock.json();
  await expect(stockTable.locator('td > span:first-child')).toHaveText(
    piece.sizes.map((size) => String(current[piece.slug]['red-hook'][size] ?? 0)),
  );
  for (const item of items) {
    const latest =
      item.slug === piece.slug
        ? current
        : ((
            await (
              await page.request.get(desk + '/api/desk/stock', {
                params: { ...params, slug: item.slug },
              })
            ).json()
          ).stock as Stock);
    expect(latest[item.slug][item.storeId][item.size]).toBe(
      stock[item.slug][item.storeId][item.size] - 1,
    );
  }

  await nav.getByRole('link', { name: 'End of day' }).click();
  for (const [title, reference, count] of [
    ['Reserved', released.ref, 2],
    ['Reserved', collected.ref, 2],
    ['Collected', collected.ref, 2],
    ['Released', released.ref, 2],
  ] as const) {
    await expect(
      page
        .getByRole('table', { name: title, exact: true })
        .getByRole('link', { name: reference, exact: true }),
    ).toHaveCount(count);
  }
  expect(clockErrors).toEqual([]);
});
