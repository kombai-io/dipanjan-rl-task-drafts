import { expect, test } from '@playwright/test';
import type {
  OfficeCollectionReport,
  OfficeCustomerDetail,
  OfficeDailyReport,
} from '@st/shared/contracts/office';
import type { Reservation, Stock } from '@st/shared/types';
import { defaultShopSystemApiKey, shopSystemApiHeader } from '@st/shared/contracts/vendor';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const shopSystem = 'http://127.0.0.1:' + (process.env.SANDBOX_PORT ?? 4100);
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const reserveAt = '2027-06-10T13:00';
const reportAt = '2027-06-14T13:00';
const customer = {
  id: 'CU1',
  name: 'Maeve Lindgren',
  email: 'maeve.lindgren@example.net',
  phone: '+1 (929) 555-0146',
};

test.use({ timezoneId: 'America/Los_Angeles' });

test('office reconciles split reservations and opens customer and staff profiles', async ({
  page,
  request,
}) => {
  const params = { asOf: reserveAt };
  await page.goto(office + '/office/dev-login?as=sofie@sorenandthorne.com&now=' + reportAt);
  await expect(page.getByRole('navigation', { name: 'Back office', exact: true })).toBeVisible();
  const dates = { asOf: reportAt, from: reserveAt.slice(0, 10), to: reserveAt.slice(0, 10) };
  const baseline = await Promise.all(
    ['reservations', 'collections'].map((report) =>
      page.request.get(office + '/api/office/reports/' + report, { params: dates }),
    ),
  );
  for (const response of baseline) expect(response.ok()).toBe(true);
  const dailyBefore: OfficeDailyReport = await baseline[0].json();
  const outcomesBefore: OfficeCollectionReport = await baseline[1].json();
  const stockResponse = await request.get(web + '/api/web/stock', { params });
  expect(stockResponse.ok()).toBe(true);
  const { stock }: { stock: Stock } = await stockResponse.json();
  const items = ['fort-greene', 'greenpoint'].map((storeId) => {
    for (const [slug, shops] of Object.entries(stock)) {
      const size = Object.entries(shops[storeId] ?? {}).find(([, quantity]) => quantity > 0)?.[0];
      if (size) return { slug, storeId, size, qty: 1 };
    }
    throw new Error('No stock at ' + storeId);
  });

  const created = await request.post(web + '/api/web/reservations', {
    params,
    data: {
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      locale: 'en',
      when: 'Later this week',
      items,
    },
  });
  expect(created.status()).toBe(201);
  const { ref, code }: Pick<Reservation, 'ref' | 'code'> = await created.json();
  const facts = await request.get(web + '/api/web/reservations/' + ref, {
    params: { ...params, code },
  });
  expect(facts.ok()).toBe(true);
  const reservation: Reservation = await facts.json();
  const fortGreene = reservation.items.find((line) => line.storeId === 'fort-greene')!;
  const marked = await request.post(
    shopSystem + '/reservations/' + ref + '/lines/' + fortGreene.id + '/collected',
    {
      headers: { [shopSystemApiHeader]: defaultShopSystemApiKey },
      data: { at: '2027-06-11T18:00:00.000Z' },
    },
  );
  expect(marked.ok()).toBe(true);

  const unauthorized = await request.get(office + '/api/office/customers/' + customer.id, {
    params: { asOf: reportAt },
  });
  expect(unauthorized.status()).toBe(401);

  const nav = page.getByRole('navigation', { name: 'Back office', exact: true });
  await expect(nav).toBeVisible();

  await nav.getByRole('link', { name: 'Reports', exact: true }).click();
  await page.getByRole('link', { name: 'Reservations by shop and day', exact: true }).click();
  await page.getByLabel('From', { exact: true }).fill(reserveAt.slice(0, 10));
  await page.getByLabel('To', { exact: true }).fill(reserveAt.slice(0, 10));
  await page.getByRole('button', { name: 'Apply filters' }).click();
  const daily = page.getByRole('table', { name: 'Daily reservations' });
  const locations = [
    ['fort-greene', 'Fort Greene'],
    ['greenpoint', 'Greenpoint'],
  ] as const;
  for (const [id, name] of locations) {
    const before = dailyBefore.rows.find((row) => row.shopId === id);
    await expect(daily.getByRole('row').filter({ hasText: name }).getByRole('cell')).toHaveText([
      name,
      String((before?.lines ?? 0) + 1),
      String((before?.pieces ?? 0) + 1),
    ]);
  }

  await page.getByRole('link', { name: 'Collected and expired', exact: true }).click();
  const outcomes = page.getByRole('table', { name: 'Collection outcomes' });
  for (const [id, name] of locations) {
    const before = outcomesBefore.rows.find((row) => row.shopId === id)!;
    const expected = [
      before.collected + Number(id === 'fort-greene'),
      before.expired + Number(id === 'greenpoint'),
      before.holding,
      before.released,
      before.cancelled,
    ];
    await expect(outcomes.getByRole('row').filter({ hasText: name }).getByRole('cell')).toHaveText(
      expected.map(String),
    );
  }
  await page.getByLabel('Shop', { exact: true }).selectOption('greenpoint');
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(outcomes.getByRole('rowheader')).toHaveText(['Greenpoint']);

  await nav.getByRole('link', { name: 'Customers', exact: true }).click();
  await page.getByRole('searchbox', { name: 'Name, email or phone' }).fill('929-555-0146');
  await page.getByRole('button', { name: 'Search customers' }).click();
  await page.getByRole('link', { name: customer.name, exact: true }).click();
  await expect(page.getByRole('heading', { name: customer.name })).toBeVisible();
  const history = page.getByRole('table', { name: 'Reservation lines' });
  const split = history.getByRole('rowgroup').filter({ hasText: ref });
  await expect(split).toHaveCount(1);
  await expect(split.getByRole('row')).toHaveCount(3);
  await expect(split.getByRole('row').filter({ hasText: 'Fort Greene' })).toContainText(
    'Collected',
  );
  await expect(split.getByRole('row').filter({ hasText: 'Greenpoint' })).toContainText('Expired');
  const purchases = page.getByRole('table', { name: 'Purchase history' });
  await expect(purchases).toContainText('Fort Greene');
  await expect(purchases).toContainText('Greenpoint');

  const profile = await page.request.get(office + '/api/office/customers/' + customer.id, {
    params: { asOf: reportAt },
  });
  expect(profile.ok()).toBe(true);
  expect(profile.headers()['cache-control']).toBe('no-store');
  const payload: OfficeCustomerDetail = await profile.json();
  expect(payload.reservations.find((row) => row.ref === ref)).not.toHaveProperty('code');
  await page.getByRole('main').getByRole('link', { name: 'Customers', exact: true }).click();
  await expect(page.getByRole('searchbox', { name: 'Name, email or phone' })).toHaveValue(
    '929-555-0146',
  );

  await nav.getByRole('link', { name: 'Staff', exact: true }).click();
  await page.getByLabel('Shop', { exact: true }).selectOption('fort-greene');
  await page.getByLabel('Role', { exact: true }).selectOption('manager');
  const directory = page.getByRole('table', { name: 'Staff directory' });
  await expect(directory.getByRole('rowheader')).toHaveText(['Jonas Berg']);
  await directory.getByRole('link', { name: 'Jonas Berg' }).click();
  await expect(page.getByRole('heading', { name: 'Jonas Berg' })).toBeVisible();
  await expect(page.getByText('Fort Greene', { exact: true })).toBeVisible();
  await expect(page.getByText('Manager', { exact: true })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Staff', exact: true }).click();
  await expect(
    page.getByRole('table', { name: 'Staff directory' }).getByRole('rowheader'),
  ).toHaveText(['Jonas Berg']);
});
