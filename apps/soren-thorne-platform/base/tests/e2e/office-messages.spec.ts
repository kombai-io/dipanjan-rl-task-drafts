import { expect, test, type APIRequestContext } from '@playwright/test';
import type { Message } from '@st/shared/contracts/messages';
import type { Stock } from '@st/shared/types';

const web = process.env.ST_WEB_URL ?? 'http://127.0.0.1:5173';
const office = process.env.ST_OFFICE_URL ?? 'http://127.0.0.1:5175';
const at = '2027-05-13T13:10';
const previewPath = '/office/messages/preview';
const previewApi = '/api/office/messages/preview';

type Copy = Omit<Message, 'sendAt'> & { sendAt: string };
type Delivery = Omit<Copy, 'subject'> & {
  ref: string | null;
  locale: 'en' | 'es';
  subject: string | null;
};

test.use({ timezoneId: 'America/Los_Angeles' });

async function reserve(request: APIRequestContext, locale: 'en' | 'es') {
  const params = { asOf: at };
  const reply = await request.get(web + '/api/web/stock', { params });
  expect(reply.ok()).toBe(true);
  const { stock }: { stock: Stock } = await reply.json();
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
      name: 'Ana Rivera',
      phone: '+1 212 555 0135',
      email: 'ana.rivera@example.net',
      locale,
      when: 'Later this week',
      items,
    },
  });
  expect(created.status()).toBe(201);
  return created.json() as Promise<{ ref: string; code: string }>;
}

test('office previews preserve the language and schedule of each reservation', async ({
  page,
  request,
}) => {
  const en = await reserve(request, 'en');
  const es = await reserve(request, 'es');
  const guest = await request.get(office + previewApi, { params: { ...en, asOf: at } });
  expect(guest.status()).toBe(401);
  await page.goto(office + '/office/dev-login?as=sofie@sorenandthorne.com&now=' + at);
  await expect(page.getByRole('navigation', { name: 'Back office' })).toBeVisible();

  const previewResponse = (ref: string) =>
    page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname === previewApi && url.searchParams.get('ref') === ref;
    });
  const spanishResponse = previewResponse(es.ref);
  await page.goto(office + previewPath + '?' + new URLSearchParams(es));
  const messages = page.locator('.office-message-list');
  await expect(messages.getByRole('heading', { name: 'Messages for ' + es.ref })).toBeVisible();
  await expect(messages.getByText('Spanish', { exact: true })).toBeVisible();
  await expect(messages.getByText('Tu reserva en Søren & Thorne (' + es.ref + ')')).toBeVisible();
  await expect(messages.getByText(/tu reserva está lista en 317 Van Brunt St/)).toBeVisible();
  await expect(messages.getByRole('heading', { level: 3 })).toHaveText([
    'Confirmation',
    'Ready to collect',
    'Reminder',
    'Hold expired',
  ]);
  const readyTime = messages
    .locator('article')
    .filter({ has: page.getByRole('heading', { name: 'Ready to collect' }) })
    .locator('time');
  await expect(readyTime).toHaveAttribute('datetime', '2027-05-13T19:10:00.000Z');

  const spanish: { messages: Copy[] } = await (await spanishResponse).json();
  const englishResponse = previewResponse(en.ref);
  await page.getByLabel('Reservation reference').fill(en.ref);
  await page.getByLabel('Reservation code').fill(en.code);
  await page.getByRole('button', { name: 'Preview messages' }).click();
  await expect(messages.getByRole('heading', { name: 'Messages for ' + en.ref })).toBeVisible();
  await expect(messages.getByText('English', { exact: true })).toBeVisible();
  await expect(
    messages.getByText('Your reservation at Søren & Thorne (' + en.ref + ')'),
  ).toBeVisible();
  await expect(messages.getByText(/your pieces are ready at 317 Van Brunt St/)).toBeVisible();
  await expect(readyTime).toHaveAttribute('datetime', '2027-05-13T19:10:00.000Z');

  const english: { messages: Copy[] } = await (await englishResponse).json();
  await page.getByRole('link', { name: 'Send log', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Send log' })).toBeVisible();
  const send = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/api/office/messages/run',
  );
  await page.getByRole('button', { name: 'Run due messages' }).click();
  const sent = await send;
  expect(sent.status()).toBe(200);
  expect(new URL(sent.url()).searchParams.get('asOf')).toBe(at);
  expect((await sent.json()).delivered).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole('status').filter({ hasText: /messages sent/ })).toBeVisible();

  const confirmations = new Map([
    [en.ref, english],
    [es.ref, spanish],
  ]);
  const found = new Map<string, Delivery>();
  let offset: number | null = 0;
  while (offset !== null && found.size < confirmations.size) {
    const response = await page.request.get(office + '/api/office/messages/log', {
      params: { asOf: at, offset },
    });
    expect(response.ok()).toBe(true);
    expect(response.headers()['cache-control']).toBe('no-store');
    const log: { rows: Delivery[]; next: number | null } = await response.json();
    for (const row of log.rows) {
      if (row.ref && confirmations.has(row.ref) && row.name === 'Confirmation')
        found.set(row.ref, row);
    }
    offset = log.next;
  }
  for (const [ref, locale] of [
    [en.ref, 'en'],
    [es.ref, 'es'],
  ]) {
    const confirmation = confirmations
      .get(ref)
      ?.messages.find((message) => message.name === 'Confirmation');
    expect(confirmation).toBeDefined();
    expect(found.get(ref)).toMatchObject({ ...confirmation, locale, ref });
  }
});
