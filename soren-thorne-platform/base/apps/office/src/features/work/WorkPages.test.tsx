// @vitest-environment jsdom
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { letterText, type Campaign } from '@st/shared/contracts/office-newsletter';
import type { AuditRow } from '@st/shared/contracts/office-operations';
import { RotaPage, clockLabel } from './RotaPage.tsx';
import { NewsletterPage } from './NewsletterPage.tsx';
import { SystemPage } from './SystemPage.tsx';
import { fieldLabel, readable, recordPage } from './AuditChanges.tsx';

beforeAll(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2027-06-16T16:00:00Z') });
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = true;
    },
  });
  Object.defineProperty(HTMLDialogElement.prototype, 'close', {
    configurable: true,
    value: function (this: HTMLDialogElement) {
      this.open = false;
    },
  });
});
afterAll(() => {
  vi.useRealTimers();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function Address() {
  const location = useLocation();
  return <output data-testid="address">{location.pathname + location.search}</output>;
}
function mount(address: string, node: ReactNode, routes: Record<string, unknown>) {
  const calls: URL[] = [];
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input, 'http://shop.local');
    calls.push(url);
    const path = url.pathname.slice('/api/office'.length);
    return Response.json(path in routes ? routes[path] : {});
  });
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(
    <QueryClientProvider client={cache}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path={address.split('?')[0]} element={node} />
          <Route path="*" element={null} />
        </Routes>
        <Address />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return calls;
}

const team = [
  { email: 'ana@example.org', name: 'Ana Ruiz' },
  { email: 'jo@example.org', name: 'Jo Park' },
];
const rota = {
  shop: 'red-hook',
  week: '2027-06-14',
  staff: team,
  shifts: [
    {
      id: 'mon',
      shop: 'red-hook',
      date: '2027-06-14',
      email: 'ana@example.org',
      start: '09:30',
      end: '16:00',
      role: 'Opening shift',
      cover: {
        substitute: 'jo@example.org',
        note: 'A dentist appointment.',
        state: 'requested',
        requestedBy: 'ana@example.org',
      },
      version: 2,
    },
    {
      id: 'wed',
      shop: 'red-hook',
      date: '2027-06-16',
      email: 'jo@example.org',
      start: '11:00',
      end: '19:00',
      role: 'Shop floor',
      cover: null,
      version: 1,
    },
  ],
  hours: [
    { email: 'ana@example.org', hours: 6.5 },
    { email: 'jo@example.org', hours: 8 },
  ],
  totalHours: 14.5,
};

it('shows the rota week as day columns with shift rows, a cover pill and the hours', async () => {
  mount('/office/staff/rota?week=2027-06-16', <RotaPage />, { '/work/rota': rota });
  const week = await screen.findByRole('region', { name: /Week of Mon 14 Jun/ });
  const days = within(week).getAllByRole('region');
  expect(days.map((d) => d.getAttribute('aria-label'))).toEqual([
    'Mon 14 Jun',
    'Tue 15 Jun',
    'Wed 16 Jun',
    'Thu 17 Jun',
    'Fri 18 Jun',
    'Sat 19 Jun',
    'Sun 20 Jun',
  ]);
  const monday = within(days[0]);
  expect(monday.getByRole('button', { name: 'Ana Ruiz' })).toBeTruthy();
  expect(monday.getByText('9:30am–4pm')).toBeTruthy();
  expect(monday.getByText('Opening shift')).toBeTruthy();
  expect(monday.getByText('Cover requested').className).toBe('status-pill');
  expect(within(days[1]).getByText('No shifts')).toBeTruthy();
  const hours = screen.getByRole('table', { name: 'Hours for the week' });
  expect(within(hours).getByRole('row', { name: 'Ana Ruiz 6.5' })).toBeTruthy();
  expect(within(hours).getByRole('row', { name: 'Total hours 14.5' })).toBeTruthy();
  expect((screen.getByLabelText('Week containing') as HTMLInputElement).value).toBe('2027-06-14');
  expect(
    within(screen.getByLabelText('Rota location'))
      .getAllByRole('option')
      .map((o) => o.textContent),
  ).toEqual(['Red Hook', 'Fort Greene', 'Greenpoint']);
});

it('opens the shift and cover editor from a name, with one primary action per form', async () => {
  mount('/office/staff/rota?week=2027-06-16', <RotaPage />, { '/work/rota': rota });
  fireEvent.click(await screen.findByRole('button', { name: 'Ana Ruiz' }));
  const editor = screen.getByRole('region', { name: 'Edit shift' });
  expect(document.activeElement?.textContent).toBe('Edit shift');
  expect(within(editor).getByText('Jo Park to cover · requested by Ana Ruiz')).toBeTruthy();
  expect(within(editor).getByText('A dentist appointment.')).toBeTruthy();
  expect(within(editor).getByRole('button', { name: 'Save shift' }).className).toBe('btn');
  expect(within(editor).getByRole('button', { name: 'Approve cover' }).className).toBe('btn');
  expect(within(editor).getByRole('button', { name: 'Decline cover' }).className).toBe(
    'btn-outline',
  );
  expect(within(editor).getByRole('button', { name: 'Close shift editor' }).className).toBe(
    'btn-outline',
  );
  expect(
    within(editor)
      .getAllByRole('option')
      .some((o) => o.textContent === 'Opening shift · 9:30am–4pm'),
  ).toBe(true);
});

it('moves between rota weeks and keeps the shop', async () => {
  const calls = mount('/office/staff/rota?shop=greenpoint&week=2027-06-16', <RotaPage />, {
    '/work/rota': rota,
  });
  fireEvent.click(await screen.findByRole('button', { name: 'Next week' }));
  expect(screen.getByTestId('address').textContent).toBe(
    '/office/staff/rota?shop=greenpoint&week=2027-06-21',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
  fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
  expect(screen.getByTestId('address').textContent).toContain('week=2027-06-07');
  fireEvent.change(screen.getByLabelText('Week containing'), { target: { value: '2027-07-01' } });
  expect(screen.getByTestId('address').textContent).toContain('week=2027-07-01');
  await vi.waitFor(() =>
    expect(calls.some((u) => u.searchParams.get('week') === '2027-07-01')).toBe(true),
  );
  expect(calls.every((u) => u.searchParams.get('shop') === 'greenpoint')).toBe(true);
});

it('formats clock times like the rest of the office', () => {
  expect(clockLabel('09:30')).toBe('9:30am');
  expect(clockLabel('19:00')).toBe('7pm');
  expect(clockLabel('12:00')).toBe('12pm');
  expect(clockLabel('00:15')).toBe('12:15am');
});

const letter = (over: Partial<Campaign>): Campaign => ({
  id: 'letter-2027-06-03',
  version: 1,
  title: 'Linen is back',
  segment: 'all',
  en: { subject: 'Linen is back', body: 'Linen shirts are on the tables again.' },
  es: { subject: 'Vuelve el lino', body: 'Las camisas de lino vuelven a las mesas.' },
  sendAt: '2027-06-03T15:00:00.000Z',
  state: 'sent',
  delivered: 98,
  failed: 2,
  audience: 100,
  unsubscribed: 1,
  ...over,
});
const letters = [
  letter({}),
  letter({
    id: 'letter-2027-05-20',
    title: 'Summer dresses',
    en: { subject: 'Summer dresses', body: 'The summer dresses are in.' },
    es: { subject: 'Vestidos de verano', body: 'Ya están aquí los vestidos.' },
    sendAt: '2027-05-20T15:00:00.000Z',
    failed: 0,
    unsubscribed: 0,
  }),
  letter({
    id: 'draft-1',
    title: 'Coats for autumn',
    segment: 'en',
    en: { subject: 'Coats for autumn', body: 'The coats arrive in September.' },
    es: { subject: 'Abrigos de otoño', body: 'Los abrigos llegan en septiembre.' },
    sendAt: null,
    state: 'draft',
    delivered: 0,
    failed: 0,
    audience: 0,
    unsubscribed: 0,
  }),
];

it('opens a letter as a full-width row under its summary with both editions rendered', async () => {
  mount('/office/newsletter', <NewsletterPage />, { '/work/newsletter/campaigns': letters });
  const table = await screen.findByRole('table', { name: 'Letters and sends' });
  const toggle = within(table).getByRole('button', { name: 'Linen is back' });
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(toggle);
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  const summary = toggle.closest('tr')!;
  const detail = summary.nextElementSibling as HTMLTableRowElement;
  expect(detail.cells).toHaveLength(1);
  expect(detail.cells[0].colSpan).toBe(summary.cells.length);
  const english = within(detail).getByRole('article', { name: 'English edition' });
  expect(within(english).getByRole('heading', { name: 'Linen is back' })).toBeTruthy();
  expect(english.textContent).toContain(
    'View in browser: https://sorenandthorne.com/newsletter/archive/letter-2027-06-03?lang=en',
  );
  expect(english.textContent).toContain('Linen shirts are on the tables again.');
  expect(english.textContent).toContain(
    'Letter preferences: https://sorenandthorne.com/newsletter/preferences',
  );
  const spanish = within(detail).getByRole('article', { name: 'Spanish edition' });
  expect(spanish.getAttribute('lang')).toBe('es');
  expect(within(spanish).getByRole('heading', { name: 'Vuelve el lino' })).toBeTruthy();
  expect(spanish.textContent).toContain('Preferencias de la carta:');
  expect(within(detail).queryByRole('button', { name: 'Edit draft' })).toBeNull();
  fireEvent.click(toggle);
  expect(summary.nextElementSibling?.querySelector('[colspan]')).toBeFalsy();
});

it('links failed and unsubscribed counts to the filtered send log and subscribers', async () => {
  mount('/office/newsletter', <NewsletterPage />, { '/work/newsletter/campaigns': letters });
  const table = await screen.findByRole('table', { name: 'Letters and sends' });
  const failed = within(table).getByRole('link', { name: '2 failed deliveries of Linen is back' });
  expect(failed.getAttribute('href')).toBe(
    '/office/messages/log?q=letter-2027-06-03&status=failed',
  );
  const left = within(table).getByRole('link', { name: '1 unsubscribe after Linen is back' });
  expect(left.getAttribute('href')).toBe('/office/newsletter?tab=subscribers&state=unsubscribed');
  const quiet = within(table).getByRole('button', { name: 'Summer dresses' }).closest('tr')!;
  expect(within(quiet).queryByRole('link')).toBeNull();
});

it('shows only the edition a one-language draft sends, and edits it', async () => {
  mount('/office/newsletter', <NewsletterPage />, { '/work/newsletter/campaigns': letters });
  fireEvent.click(await screen.findByRole('button', { name: 'Coats for autumn' }));
  expect(screen.getByRole('article', { name: 'English edition' })).toBeTruthy();
  expect(screen.queryByRole('article', { name: 'Spanish edition' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Edit draft' }));
  expect(screen.getByTestId('address').textContent).toBe('/office/newsletter?edit=draft-1');
  expect(await screen.findByRole('heading', { name: 'Edit campaign' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Save draft' }).className).toBe('btn');
  expect(screen.getByRole('button', { name: 'Close composer' }).className).toBe('btn-outline');
});

it('keeps searching, sorting and paging the letters in the address', async () => {
  mount('/office/newsletter', <NewsletterPage />, { '/work/newsletter/campaigns': letters });
  const table = await screen.findByRole('table', { name: 'Letters and sends' });
  fireEvent.click(within(table).getByRole('button', { name: 'Failed' }));
  expect(screen.getByTestId('address').textContent).toContain('table.sort=failed');
  const titles = () =>
    within(screen.getByRole('table', { name: 'Letters and sends' }))
      .getAllByRole('button', { expanded: false })
      .map((b) => b.textContent);
  expect(titles()).toEqual(['Summer dresses', 'Coats for autumn', 'Linen is back']);
  fireEvent.change(screen.getByLabelText('Search letters'), { target: { value: 'vestidos' } });
  expect(screen.getByTestId('address').textContent).toContain('table.q=vestidos');
  expect(titles()).toEqual(['Summer dresses']);
  fireEvent.change(screen.getByLabelText('Search letters'), { target: { value: 'nothing' } });
  expect(screen.getByText('No letters match this search.')).toBeTruthy();
  expect(screen.queryByRole('table', { name: 'Letters and sends' })).toBeNull();
});

it('builds the text a subscriber receives', () => {
  expect(letterText(letters[0], 'es', 'https://example.org/p')).toBe(
    'Ver en el navegador: https://sorenandthorne.com/newsletter/archive/letter-2027-06-03?lang=es' +
      '\n\nLas camisas de lino vuelven a las mesas.\n\nPreferencias de la carta: https://example.org/p',
  );
});

const staff = {
  rows: [
    { email: 'edda@example.org', name: 'Edda Wilson', role: 'associate', shopId: 'red-hook' },
    { email: 'sofie@example.org', name: 'Sofie Thorne', role: 'owner', shopId: null },
  ],
  shops: [],
};
const entries: AuditRow[] = [
  {
    id: 3,
    at: '2027-06-16T18:26:00.000Z',
    actor: 'edda@example.org',
    entity: 'hem',
    entityId: 'HM-1B27',
    action: 'ready',
    before: { status: 'with-tailor', readyAt: null, readyBy: null, inseam: 73 },
    after: {
      status: 'ready',
      readyAt: '2027-06-16T18:26:00.000Z',
      readyBy: 'edda@example.org',
      inseam: 73,
    },
  },
  {
    id: 2,
    at: '2027-06-15T14:00:00.000Z',
    actor: 'sofie@example.org',
    entity: 'translation',
    entityId: 'product/linen-shirt/color',
    action: 'translate',
    before: 'Lino',
    after: 'Lino claro',
  },
];

it('shows people by name, filters by a staff member and opens changes in a sheet', async () => {
  const calls = mount('/office/system', <SystemPage />, {
    '/session': { role: 'owner' },
    '/staff': staff,
    '/work/audit': { rows: entries, total: 2, page: 1, pageSize: 25 },
  });
  const table = await screen.findByRole('table', { name: 'Audit entries' });
  expect(await within(table).findByText('Edda Wilson')).toBeTruthy();
  expect(within(table).getByText('Edda Wilson').getAttribute('title')).toBe('edda@example.org');
  const product = within(table).getByRole('link', { name: 'Open product' });
  expect(product.getAttribute('href')).toBe('/office/catalog/products/linen-shirt');
  const person = screen.getByLabelText('Person');
  expect(
    within(person)
      .getAllByRole('option')
      .map((o) => o.textContent),
  ).toEqual(['Anyone', 'Edda Wilson', 'Sofie Thorne']);
  fireEvent.change(person, { target: { value: 'edda@example.org' } });
  await vi.waitFor(() =>
    expect(calls.some((u) => u.searchParams.get('actor') === 'edda@example.org')).toBe(true),
  );
  expect(screen.getByRole('button', { name: 'Remove Person · Edda Wilson' })).toBeTruthy();
  fireEvent.click(within(table).getByRole('button', { name: 'Hem ticket · HM-1B27' }));
  const sheet = screen.getByRole('dialog', { name: 'Hem ticket · HM-1B27' });
  const diff = within(sheet).getByRole('table', { name: 'Changed fields' });
  const rows = within(diff)
    .getAllByRole('row')
    .slice(1)
    .map((r) => [...r.children].map((c) => c.textContent));
  expect(rows).toEqual([
    ['Ready at', '—', 'Wed 16 Jun, 2:26pm'],
    ['Ready by', '—', 'Edda Wilson'],
    ['Status', 'With tailor', 'Ready'],
  ]);
  expect(sheet.textContent).not.toContain('"');
  fireEvent.click(within(sheet).getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(
    within(table).getByRole('button', { name: 'Translation · product/linen-shirt/color' }),
  );
  const copy = within(screen.getByRole('dialog')).getByRole('table', { name: 'Changed fields' });
  expect(within(copy).getByRole('row', { name: 'Value Lino Lino claro' })).toBeTruthy();
});

it('shows marketing a plain no-access state without tabs or a retry', async () => {
  mount('/office/system', <SystemPage />, {
    '/session': { role: 'marketing' },
    '/work/audit': { error: { message: 'Owner or developer access is required.' } },
  });
  expect(await screen.findByText(/You don’t have access to System/)).toBeTruthy();
  expect(screen.queryByRole('navigation', { name: 'System' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
  expect(screen.queryByLabelText('Person')).toBeNull();
});

it('reads stored audit values and paths for people', () => {
  expect(fieldLabel('spanish.readyAt')).toBe('Spanish · ready at');
  expect(fieldLabel('panels.0.piece')).toBe('Panels · 1 · piece');
  expect(fieldLabel('')).toBe('Value');
  expect(readable(null)).toBe('—');
  expect(readable(true)).toBe('Yes');
  expect(readable(1500)).toBe('1,500');
  expect(readable('2027-06-16')).toBe('Wed 16 Jun');
  expect(readable([])).toBe('None');
  expect(readable(['S', 'M'])).toBe('S, M');
  expect(readable({ area: 'office' })).toBe('Area: office');
  expect(readable('ana@example.org', new Map([['ana@example.org', 'Ana Ruiz']]))).toBe('Ana Ruiz');
});

it('links audit records to their office pages where there is one', () => {
  const row = (entity: string, entityId: string, after: unknown = null): AuditRow => ({
    id: 1,
    at: '2027-06-16T18:26:00.000Z',
    actor: 'sofie@example.org',
    entity,
    entityId,
    action: 'edit',
    before: null,
    after,
  });
  expect(recordPage(row('journal-studio', 'the-coat-rail'))?.to).toBe(
    '/office/content/journal/the-coat-rail',
  );
  expect(recordPage(row('event-studio', '12'))?.to).toBe('/office/content/events/12');
  expect(recordPage(row('lookbook', 'light'))?.to).toBe('/office/content/lookbooks/light');
  expect(recordPage(row('event-capacity', 'loire'))?.to).toBe(
    '/office/content/events/loire/attendance',
  );
  expect(recordPage(row('event-rsvp', 'r1', { eventSlug: 'loire' }))?.to).toBe(
    '/office/content/events/loire/attendance',
  );
  expect(recordPage(row('translation', 'lookbook/light/title'))?.label).toBe('Open lookbook');
  expect(recordPage(row('translation', 'brand/asta/note'))).toBeNull();
  expect(recordPage(row('hem', 'HM-1B27'))).toBeNull();
});
