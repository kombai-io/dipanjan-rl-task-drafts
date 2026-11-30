import { expect, test, type Page } from '@playwright/test';
import type { HemTicket } from '@st/shared/contracts/hems';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const desk = process.env.ST_DESK_URL ?? 'http://127.0.0.1:5174';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const mobile = '+1 (917) 555-0118';
const actor = 'maya@sorenandthorne.com';

async function login(page: Page, area: 'web' | 'desk' | 'office', email: string, at: string) {
  const origin = { web, desk, office }[area];
  const result = await page.request.post(origin + '/api/' + area + '/dev-login', {
    params: { asOf: at },
    data: { email },
  });
  expect(result.status()).toBe(200);
}
async function mark(page: Page, label: string, expected: string) {
  await page.getByRole('button', { name: label, exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Confirm', exact: true }).click();
  await expect(page.getByRole('status').filter({ hasText: expected })).toBeVisible();
}

test('a pair follows the tailor’s round through collection and the customer’s ready text', async ({
  page,
}) => {
  const horizon = '2037-01-01T16:00';
  await login(page, 'desk', actor, horizon);
  const history = await page.request.get(desk + '/api/desk/hems', {
    params: { asOf: horizon, q: 'P-7838', sort: 'takenAt', dir: 'desc' },
  });
  expect(history.ok()).toBeTruthy();
  const rows: HemTicket[] = (await history.json()).rows;
  const previous = rows.find((row) => row.pinnedNote === 'Keep the original double fold.');
  const base = previous
    ? Date.parse(previous.takenAt.slice(0, 10) + 'T12:00:00Z') + 14 * 86_400_000
    : Date.parse('2027-06-08T12:00:00Z');
  const date = (offset: number) => new Date(base + offset * 86_400_000).toISOString().slice(0, 10);
  const intake = date(0) + 'T14:21',
    round = date(1) + 'T13:15',
    returned = date(8) + 'T14:32';
  await login(page, 'desk', actor, intake);
  const stockBefore = await (
    await page.request.get(web + '/api/web/stock', { params: { asOf: returned } })
  ).json();
  await page.goto(desk + '/desk/hems/intake?now=' + intake);
  await page.getByLabel('Receipt mobile').fill(mobile);
  await page.getByRole('button', { name: 'Find purchases' }).click();
  const select = page.getByLabel('Purchase line');
  await expect(select).toBeVisible();
  const value = await select.getByRole('option', { name: /jeans/i }).first().getAttribute('value');
  await select.selectOption(value!);
  await page.getByLabel('Finished inseam').fill('73.5');
  await page.getByLabel('Pinned length').fill('Keep the original double fold.');
  const created = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === '/api/desk/hems' &&
      response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Take in pair', exact: true }).click();
  const response = await created;
  expect(response.status()).toBe(201);
  const ticket: HemTicket = await response.json();
  expect(ticket.shopId).toBe('red-hook');
  expect(ticket.promisedDate).toBe(date(8));
  await expect(page.getByRole('heading', { name: 'Hem ticket ' + ticket.ref })).toBeVisible();
  await login(page, 'desk', actor, round);
  await page.goto(desk + '/desk/hems/round?now=' + round);
  await expect(page.getByRole('button', { name: 'Print this round' })).toBeEnabled();
  await page.getByRole('link', { name: ticket.ref }).click();
  await mark(page, 'With the tailor', 'With the tailor recorded.');
  await login(page, 'desk', actor, returned);
  await page.goto(desk + '/desk/hems/' + ticket.ref + '?now=' + returned);
  await mark(page, 'Back in the shop', 'Back in the shop recorded.');
  await mark(page, 'Ready', 'Ready recorded.');

  await login(page, 'office', 'sofie@sorenandthorne.com', returned);
  await page.goto(office + '/office/messages/preview?hem=' + ticket.ref + '&now=' + returned);
  await expect(page.getByRole('heading', { name: 'Messages for ' + ticket.ref })).toBeVisible();
  const text = page.locator('.office-message-body');
  await expect(text).toContainText('317 Van Brunt Street, Red Hook');
  const body = await text.innerText();
  await page.getByRole('link', { name: 'Find deliveries' }).click();
  const delivery = page.getByRole('row').filter({ hasText: ticket.ref }).first();
  await delivery.getByRole('button', { expanded: false }).click();
  await expect(page.locator('.office-detail-row .office-message-body')).toHaveText(body);
  const instants = await delivery
    .locator('time')
    .evaluateAll((elements) => elements.map((el) => el.getAttribute('datetime')));
  expect(instants).toHaveLength(2);
  expect(instants[0]).toBe(instants[1]);
  expect(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/New_York',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(instants[0]!)),
  ).toBe('14:32');
  await login(page, 'web', 'clara.mendes@example.com', returned);
  await page.goto(web + '/account/hems?now=' + returned);
  await page.getByRole('link', { name: ticket.ref }).click();
  await expect(
    page.getByText('317 Van Brunt Street, Red Hook, Brooklyn, NY 11231', { exact: true }),
  ).toBeVisible();
  await expect(page.getByText('Ready', { exact: true })).toBeVisible();
  await page.goto(desk + '/desk/hems/' + ticket.ref + '?now=' + returned);
  await mark(page, 'Collected', 'Collected recorded.');
  const stockAfter = await (
    await page.request.get(web + '/api/web/stock', { params: { asOf: returned } })
  ).json();
  expect(stockAfter.stock).toEqual(stockBefore.stock);
});
