// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import type { ReactNode } from 'react';
import { EventAttendance } from './EventAttendance.tsx';
import { SystemPage } from './SystemPage.tsx';
import { RotaPage } from './RotaPage.tsx';
import { NewsletterPage } from './NewsletterPage.tsx';
import { MediaLibrary } from '../catalog/MediaLibrary.tsx';
import { TranslationWorkbench } from '../catalog/TranslationWorkbench.tsx';
import { MerchGrid } from '../catalog/MerchGrid.tsx';
import { LookbookList, LookbookStudio } from '../content/LookbookStudio.tsx';
import { StudioVersions } from '../content/StudioTools.tsx';
import { Reconciliation } from '../reports/Reconciliation.tsx';
import { TradingReport } from '../reports/TradingReport.tsx';
import { DeliveryHistory, Suppressions } from '../messages/DeliveryHistory.tsx';
import { PreviewPage } from '../messages/PreviewPage.tsx';
const nop = () => {};
const pager = { total: 0, page: 1, pageSize: 25, rows: [] };
const publicEvent = {
  title: 'June at the bar',
  slug: 'june-at-the-bar',
  date: '2027-06-18',
  time: '7pm',
  shopId: 'red-hook',
  note: 'Wine tasting',
  spanish: { title: 'Junio en la barra', note: 'Cata de vinos' },
};
type Example = {
  name: string;
  node: ReactNode;
  address: string;
  route?: string;
  endpoint: string;
  empty: unknown;
  text: string;
  extras?: Record<string, unknown>;
};
const cases: Example[] = [
  {
    name: 'media library',
    node: <MediaLibrary />,
    address: '/office/catalog/images',
    endpoint: '/work/media',
    empty: { rows: [], total: 0, page: 1, choices: [] },
    text: 'There are no photographs in the library yet.',
  },
  {
    name: 'catalog translation workbench',
    node: <TranslationWorkbench />,
    address: '/office/catalog/translations',
    endpoint: '/work/translations',
    empty: { rows: [], total: 0, page: 1, available: 0 },
    text: 'There are no catalog or editorial fields yet.',
  },
  {
    name: 'content translation workbench',
    node: <TranslationWorkbench />,
    address: '/office/content/translations?status=Reviewed',
    endpoint: '/work/translations',
    empty: { rows: [], total: 0, page: 1, available: 0 },
    text: 'No fields match these filters.',
  },
  {
    name: 'audit retention',
    node: <SystemPage />,
    address: '/office/system?tab=retention',
    endpoint: '/retention',
    empty: { days: 3650, version: 0, changedAt: null, eligible: 0, archived: 0, runs: [] },
    extras: { '/session': { role: 'owner' } },
    text: 'The first monthly archive run has not taken place.',
  },
  {
    name: 'reservation reconciliation',
    node: <Reconciliation />,
    address: '/office/reports/reconciliation?day=2027-06-16',
    endpoint: '/work/reconciliation/platform',
    extras: { '/work/reconciliation/till': [] },
    empty: [],
    text: 'Neither register has reservations for this day.',
  },
  {
    name: 'lookbook list',
    node: <LookbookList />,
    address: '/office/content/lookbooks',
    endpoint: '/work/lookbooks',
    empty: [],
    text: 'No lookbooks yet. Start the first edition.',
  },
  {
    name: 'lookbook history',
    node: <LookbookStudio />,
    address: '/office/content/lookbooks/linen',
    route: '/office/content/lookbooks/:slug',
    endpoint: '/work/lookbooks/linen',
    empty: { editions: [] },
    text: 'This lookbook has no editions.',
  },
  {
    name: 'event attendance',
    node: <EventAttendance />,
    address: '/office/content/events/june/attendance',
    route: '/office/content/events/:slug/attendance',
    endpoint: '/work/events/june',
    empty: {
      summary: {
        eventTitle: 'June',
        eventDate: '2027-06-18',
        eventTime: '19:00',
        capacity: 25,
        confirmed: 0,
        waiting: 0,
        checkedIn: 0,
      },
      total: 0,
      page: 1,
      pageSize: 25,
      entries: [],
    },
    text: 'There are no bookings for this event.',
  },
  {
    name: 'rota',
    node: <RotaPage />,
    address: '/office/staff/rota',
    endpoint: '/work/rota',
    empty: {
      shop: 'red-hook',
      week: '2027-06-14',
      staff: [],
      shifts: [],
      hours: [],
      totalHours: 0,
    },
    text: 'No shifts scheduled for this week. Add a shift to start the rota.',
  },
  {
    name: 'newsletter campaigns',
    node: <NewsletterPage />,
    address: '/office/newsletter',
    endpoint: '/work/newsletter/campaigns',
    empty: [],
    text: 'No letters yet. Compose the first letter.',
  },
  {
    name: 'newsletter subscribers',
    node: <NewsletterPage />,
    address: '/office/newsletter?tab=subscribers',
    endpoint: '/work/newsletter/subscribers',
    empty: { ...pager, all: 0 },
    text: 'There are no subscribers yet.',
  },
  {
    name: 'trading reports',
    node: <TradingReport />,
    address: '/office/reports/trading',
    endpoint: '/work/trading',
    empty: {
      kind: 'collections',
      rows: [],
      total: { numerator: 0, denominator: 0, value: null, prior: null },
      from: '2027-06-01',
      to: '2027-06-18',
      compareFrom: '2027-05-13',
      compareTo: '2027-05-31',
      unit: '%',
      note: 'Period comparison',
      numeratorLabel: 'Collected',
      denominatorLabel: 'Closed',
    },
    text: 'No activity in these dates. Choose another period.',
  },
  {
    name: 'system audit',
    node: <SystemPage />,
    address: '/office/system',
    endpoint: '/work/audit',
    empty: pager,
    text: 'No activity matches the selected filters.',
    extras: { '/session': { role: 'owner' } },
  },
  {
    name: 'dead letters',
    node: <SystemPage />,
    address: '/office/system?tab=jobs',
    endpoint: '/jobs',
    empty: pager,
    text: 'There are no dead letters in this view.',
    extras: { '/session': { role: 'engineering' } },
  },
  {
    name: 'suppression register',
    node: <Suppressions />,
    address: '/office/messages/suppressions',
    endpoint: '/provider/suppressions',
    empty: [],
    text: 'No addresses have been suppressed.',
  },
  {
    name: 'delivery timeline',
    node: <DeliveryHistory />,
    address: '/office/messages/delivery/m123',
    route: '/office/messages/delivery/:id',
    endpoint: '/provider/messages/m123',
    empty: {
      message: {
        id: 'm123',
        locale: 'en',
        kind: 'email',
        recipient: 'jo@example.org',
        subject: 'Thanks',
        body: 'See you Thursday.',
        status: 'queued',
      },
      events: [],
    },
    text: 'No provider marks have arrived.',
  },
  {
    name: 'catalog merchandising',
    node: <MerchGrid />,
    address: '/office/catalog/merchandising',
    endpoint: '/work/merch',
    empty: { products: [], collections: [], last: null },
    text: 'The catalog has no size rows yet.',
    extras: { '/work/merch/stock': { stock: {}, shops: [] } },
  },
  {
    name: 'studio versions',
    node: <StudioVersions type="event" id="10" revision={0} onRestored={nop} />,
    address: '/office/content/events/june-at-the-bar',
    endpoint: '/work/studio/event/10',
    empty: { editions: [], published: { id: '10', revision: 0, record: publicEvent }, images: [] },
    text: 'Each draft you save is kept here as a version.',
  },
  {
    name: 'digest preview',
    node: <PreviewPage />,
    address: '/office/messages/preview?digest=CU90&week=2027-06-17',
    endpoint: '/messages/preview',
    empty: { ref: 'CU90', locale: 'es', messages: [] },
    text: 'No saved sizes returned for this digest, or the customer has paused it.',
  },
];
function mount(row: Example) {
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(
    <QueryClientProvider client={cache}>
      <MemoryRouter initialEntries={[row.address]}>
        <Routes>
          <Route path={row.route ?? row.address.split('?')[0]} element={row.node} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
it.each(cases)('$name shows its loading layout, failure and retry to empty result', async (row) => {
  let release: () => void = nop;
  let calls = 0;
  vi.stubGlobal('fetch', async (input: string) => {
    const path = new URL(input, 'http://shop.local').pathname.slice('/api/office'.length);
    if (path !== row.endpoint) return Response.json(row.extras?.[path] ?? {});
    if (calls++ === 0) {
      await new Promise<void>((done) => {
        release = done;
      });
      return Response.json({ error: { message: 'Register unavailable.' } }, { status: 503 });
    }
    return Response.json(row.empty);
  });
  const view = mount(row);
  expect(
    view.container.querySelector(
      '[aria-busy="true"], .office-message-skeleton, [aria-label="Loading messages…"]',
    ),
  ).toBeTruthy();
  await act(async () => release());
  const button = await screen.findByRole('button', { name: 'Try again' });
  fireEvent.click(button);
  expect(await screen.findByText(row.text)).toBeTruthy();
  expect(calls).toBe(2);
});
it('keeps catalog rows readable when the stock service fails', async () => {
  const row = cases.find((r) => r.name === 'catalog merchandising')!;
  vi.stubGlobal('fetch', async (input: string) =>
    input.includes('/stock')
      ? Response.json({ error: { message: 'Counts offline.' } }, { status: 502 })
      : Response.json({
          products: [
            {
              slug: 'june-coat',
              name: 'June coat',
              brand: 'Asta',
              sizes: ['S', 'M'],
              price: 180,
              isNew: false,
              collections: [],
              arrivalDate: null,
              featuredOrder: null,
              version: 0,
            },
          ],
          collections: [],
          last: null,
        }),
  );
  mount(row);
  expect(await screen.findAllByText('June coat')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Retry stock' })).toBeTruthy();
});

it('retains the shift draft and associates the rejected fields with their inputs', async () => {
  const example = cases.find((r) => r.name === 'rota')!;
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) =>
    init?.method === 'POST'
      ? Response.json(
          {
            error: {
              message: 'Check the shift.',
              fields: {
                date: 'Outside this week.',
                start: 'Conflicting start.',
                end: 'Conflicting end.',
                role: 'Duty unavailable.',
              },
            },
          },
          { status: 422 },
        )
      : Response.json({
          ...(example.empty as object),
          staff: [{ email: 'jo@example.org', name: 'Jo' }],
        }),
  );
  mount(example);
  fireEvent.click(await screen.findByRole('button', { name: 'Add shift' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Save shift' }));
  await screen.findByText('Outside this week.');
  for (const [label, detail] of [
    ['Shift date', 'Outside this week.'],
    ['Start time', 'Conflicting start.'],
    ['End time', 'Conflicting end.'],
    ['Duty', 'Duty unavailable.'],
  ]) {
    const field = screen.getByLabelText(label);
    expect(document.getElementById(field.getAttribute('aria-describedby')!)?.textContent).toBe(
      detail,
    );
  }
  expect((screen.getByLabelText('Duty') as HTMLInputElement).value).toBe('Shop floor');
});

it('requests a new page and ordering from the event register', async () => {
  const row = cases.find((r) => r.name === 'event attendance')!;
  const calls: URLSearchParams[] = [];
  vi.stubGlobal('fetch', async (url: string) => {
    const params = new URL(url, 'http://shop.local').searchParams;
    calls.push(params);
    return Response.json({
      ...(row.empty as object),
      total: 32,
      page: Number(params.get('page')),
      pageSize: 25,
      entries: [
        {
          id: 'guest',
          name: 'June reader',
          email: 'reader@example.org',
          guests: 1,
          status: 'confirmed',
          checkedAt: null,
        },
      ],
    });
  });
  mount(row);
  fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
  await vi.waitFor(() => expect(calls.at(-1)?.get('page')).toBe('2'));
  fireEvent.click(screen.getByRole('button', { name: /^Guest$/ }));
  await vi.waitFor(() => expect(calls.at(-1)?.get('sort')).toBe('name'));
  expect(calls.at(-1)?.get('page')).toBe('1');
});

it('edits an ordered draft during a catalog outage', async () => {
  const row: Example = {
    name: 'new lookbook',
    address: '/office/content/lookbooks/new',
    route: '/office/content/lookbooks/:slug',
    node: <LookbookStudio />,
    endpoint: '/work/lookbook-pieces',
    empty: [],
    text: '',
  };
  let calls = 0;
  vi.stubGlobal('fetch', async () =>
    ++calls === 1
      ? Response.json({}, { status: 503 })
      : Response.json([{ slug: 'linen', name: 'Linen coat', image: '/images/products/linen.jpg' }]),
  );
  mount(row);
  fireEvent.change(screen.getByLabelText('English title'), { target: { value: 'Sunday morning' } });
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  fireEvent.change(await screen.findByLabelText('Piece 1'), { target: { value: 'linen' } });
  expect((screen.getByLabelText('Photograph path') as HTMLInputElement).value).toBe(
    '/images/products/linen.jpg',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Add a piece' }));
  fireEvent.click(screen.getAllByRole('button', { name: 'Move earlier' })[1]);
  expect((screen.getByLabelText('Piece 2') as HTMLSelectElement).value).toBe('linen');
  fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(screen.getAllByRole('alert').some((el) => el.textContent?.includes('slug'))).toBe(true);
  expect((screen.getByLabelText('English title') as HTMLInputElement).value).toBe('Sunday morning');
});

it('keeps the platform register readable while the till is unavailable and compares after retry', async () => {
  const example = cases.find((r) => r.name === 'reservation reconciliation')!;
  const row = { ref: 'ST-ABC2', status: 'recorded', lines: 2 };
  let attempts = 0;
  vi.stubGlobal('fetch', async (path: string) =>
    path.includes('/platform')
      ? Response.json([row, row])
      : attempts++ === 0
        ? Response.json({}, { status: 503 })
        : Response.json([row]),
  );
  mount(example);
  expect(await screen.findByText('2 records read.')).toBeTruthy();
  expect(screen.queryByRole('heading', { name: /Reconciliation for/ })).toBeNull();
  fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Repeated confirmation')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'All references' }));
  expect(await screen.findByRole('button', { name: 'All references', pressed: true })).toBeTruthy();
  expect(screen.getByText('1 reference compared · 1 mismatch')).toBeTruthy();
});

it('validates the archive age and opens the archived collection with its filters', async () => {
  const row = cases.find((r) => r.name === 'audit retention')!;
  let query = '';
  vi.stubGlobal('fetch', async (path: string) => {
    if (path.includes('/work/audit')) {
      query = path;
      return Response.json(pager);
    }
    return Response.json(path.includes('/session') ? { role: 'owner' } : row.empty);
  });
  mount(row);
  const input = await screen.findByLabelText('Keep active for (days)');
  fireEvent.change(input, { target: { value: '0' } });
  fireEvent.blur(input);
  expect(screen.getByText('Check the retention age.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Browse archived entries' }));
  expect(await screen.findByText('No activity matches the selected filters.')).toBeTruthy();
  expect(new URL(query, location.origin).searchParams.get('archive')).toBe('archived');
});
