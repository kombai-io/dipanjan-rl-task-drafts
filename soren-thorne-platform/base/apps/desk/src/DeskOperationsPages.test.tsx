// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { DeskApp } from './DeskApp.tsx';

const clock = '2027-07-15T12:10';
const at = '2027-07-15T16:10:00.000Z';
const empty = { rows: [], page: 1, limit: 25, total: 0, unfiltered: 0 };
const staff = {
  name: 'Edda Wilson',
  email: 'edda@sorenandthorne.com',
  role: 'associate',
  shopId: 'red-hook',
};
const owners = [{ email: staff.email, name: staff.name }];
const counter = {
  place: 'Red Hook, Brooklyn',
  address: '317 Van Brunt Street',
  hours: 'Tue–Sat 11am–7pm',
  today: null,
};
const delivery = {
  id: 'DL-TEST',
  po: 'PO-TEST',
  brand: 'Eden',
  shopId: 'red-hook',
  expectedAt: '2027-07-15',
  recordedAt: at,
  receivedAt: null,
  receivedVia: null,
  lines: [
    { id: 'DL-TEST-1', slug: 'shirt', size: 'M', expected: 3, received: 0, damaged: 0, note: '' },
  ],
};
const card = {
  number: 'GC-123ABC4567',
  balanceCents: 5000,
  amountCents: 5000,
  status: 'active',
  issuedAt: at,
  issuedShop: 'red-hook',
  buyer: 'Emil',
  recipient: 'Nora',
  message: 'For your birthday',
  history: [],
};
const issue = {
  id: 'I-TEST',
  title: 'Check the navy tag',
  kind: 'piece',
  ownerEmail: staff.email,
  dueOn: '2027-07-16',
  status: 'open',
  version: 1,
  createdAt: at,
  updatedAt: at,
  resolvedAt: null,
};
const event = {
  eventSlug: 'studio-evening',
  eventTitle: 'Studio evening',
  eventDate: '2027-07-15',
  eventTime: '5pm',
  shopId: 'red-hook',
  capacity: 16,
  confirmed: 16,
  waiting: 2,
  remaining: 0,
  checkedIn: 3,
  revision: 1,
};
const draft = {
  id: 'COUNT-TEST',
  version: 1,
  createdAt: at,
  postedAt: null,
  preparedBy: staff.email,
  postedBy: null,
  vendorCountId: null,
  lines: [{ slug: 'shirt', size: 'M', counted: 0, expected: 2 }],
};
const slip = {
  ref: 'ST-TEST',
  customer: 'Nora Sato',
  shop: counter,
  collectBy: at,
  items: [{ id: 'line-1', slug: 'shirt', size: 'M', storeId: 'red-hook', qty: 2 }],
};

function view(
  path: string,
  respond: (url: URL, options?: RequestInit) => Response | Promise<Response> | undefined,
  user = staff,
) {
  const fetch = vi.fn((address: string, options?: RequestInit) => {
    const url = new URL(address, location.origin);
    const next = respond(url, options);
    if (next) return next;
    switch (url.pathname) {
      case '/api/desk/session':
        return Response.json(user, { headers: { 'x-st-dev-login': 'true' } });
      case '/api/desk/counter':
        return Response.json({ at, counter });
      case '/api/web/catalog':
        return Response.json([{ slug: 'shirt', name: 'Cotton shirt', sizes: ['M'] }]);
      case '/api/desk/issues/owners':
        return Response.json(owners);
      case '/api/desk/issues/handover':
        return Response.json({ today: '2027-07-15', open: 0, due: 0, overdue: 0, recent: [] });
      default:
        return new Response(null, { status: 404 });
    }
  });
  vi.stubGlobal('fetch', fetch);
  window.history.replaceState(null, '', path + (path.includes('?') ? '&' : '?') + 'now=' + clock);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <DeskApp />
      </BrowserRouter>
    </QueryClientProvider>,
  );
  return fetch;
}
function gate() {
  let resolve!: (value: Response) => void;
  const promise = new Promise<Response>((complete) => {
    resolve = complete;
  });
  return { promise, resolve };
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

const callback = {
  id: 'CR-TEST',
  customer: 'Mina Point',
  phone: '718-555-0128',
  piece: 'Waxed jacket',
  size: 'M',
  owner: staff.email,
  due: '2027-07-18',
  status: 'open',
  version: 1,
  outcome: '',
};
const callbackView = {
  request: callback,
  thread: [{ version: 1, at, actor: staff.email, body: 'Call after lunch.' }],
};
const routes = [
  [
    '/desk/requests',
    '/api/desk/requests',
    'Loading call-backs…',
    'Could not load customer requests.',
    empty,
    'There are no call-backs in this view.',
  ],
  [
    '/desk/requests/CR-TEST',
    '/api/desk/requests/CR-TEST',
    'Loading call-back…',
    'Could not load the call-back thread.',
    callbackView,
    'Call after lunch.',
  ],
  [
    '/desk/deliveries',
    '/api/desk/deliveries',
    'Loading deliveries…',
    'Could not load deliveries.',
    empty,
    'No deliveries are expected at the counter.',
  ],
  [
    '/desk/deliveries/DL-TEST',
    '/api/desk/deliveries/DL-TEST',
    'Loading purchase order…',
    'Could not load this delivery.',
    delivery,
    'Receive pieces',
  ],
  [
    '/desk/counts',
    '/api/desk/counts',
    'Loading count history…',
    'Could not load count history.',
    empty,
    'No count sheets have been recorded.',
  ],
  [
    '/desk/counts?mode=sheet',
    '/api/desk/counts/sheet',
    'Loading count sizes…',
    'Could not load this count sheet.',
    { ...empty, groups: [] },
    'There are no sizes in this group.',
  ],
  [
    '/desk/counts/COUNT-TEST',
    '/api/desk/counts/COUNT-TEST',
    'Loading count…',
    'Could not load this count.',
    draft,
    'Count submitted for manager review.',
  ],
  [
    '/desk/print/slip/ST-TEST',
    '/api/desk/slips/ST-TEST',
    'Loading hold slip…',
    'Could not load the hold slip.',
    slip,
    'Pieces are held for 48 hours from when they’re ready.',
  ],
  [
    '/desk/returns',
    '/api/desk/returns',
    'Loading returns…',
    'Could not load returns.',
    empty,
    'This shop has no returns yet.',
  ],
  [
    '/desk/returns/receipts/P-TEST',
    '/api/desk/returns/receipts/P-TEST',
    'Loading receipt…',
    'Could not load this receipt. Check its number and try again.',
    { purchase: { at, items: [], payments: [] }, returns: [], daysSince: 15 },
    'This purchase is outside its 14-day return window.',
  ],
  [
    '/desk/returns/slips/RT-TEST',
    '/api/desk/returns/RT-TEST',
    'Loading return slip…',
    'Could not load this return slip.',
    {
      id: 'RT-TEST',
      purchaseId: 'P-TEST',
      at,
      shopId: 'red-hook',
      outcome: { kind: 'refund' },
      amountCents: 12000,
      lines: [],
    },
    'RT-TEST',
  ],
  [
    '/desk/gift-cards',
    '/api/desk/gift-cards',
    'Loading gift cards…',
    'Could not load gift cards.',
    empty,
    'This counter has not issued any gift cards.',
  ],
  [
    '/desk/gift-cards/GC-123ABC4567',
    '/api/desk/gift-cards/GC-123ABC4567',
    'Loading gift card balance…',
    'Could not find this gift card.',
    card,
    'There is no card history yet.',
  ],
  [
    '/desk/gift-cards/GC-123ABC4567/insert',
    '/api/desk/gift-cards/GC-123ABC4567',
    'Loading gift card insert…',
    'Could not find this gift card.',
    card,
    'A gift for Nora',
  ],
  [
    '/desk/issues',
    '/api/desk/issues',
    'Loading issues…',
    'Could not load counter issues.',
    empty,
    'There are no open issues for this shop.',
  ],
  [
    '/desk/issues/I-TEST',
    '/api/desk/issues/I-TEST',
    'Loading issue…',
    'Could not load this counter issue.',
    { issue, notes: [] },
    'No notes yet.',
  ],
  [
    '/desk/events',
    '/api/desk/events',
    'Loading today’s events…',
    'Could not load today’s events.',
    empty,
    'There are no events at this shop today.',
  ],
  [
    '/desk/events/studio-evening',
    '/api/desk/events/studio-evening',
    'Loading door list…',
    'Could not load the event door list.',
    { ...empty, summary: event },
    'This event is full. Walk-ins are closed.',
  ],
] as const;

it.each(routes)(
  '%s displays loading, retry and its resulting content',
  async (url, endpoint, skeleton, error, data, text) => {
    const initial = gate();
    let attempts = 0;
    const path = endpoint.endsWith('COUNT-TEST') ? url + '?submitted=1' : url;
    view(path, ({ pathname }) =>
      pathname === endpoint
        ? ++attempts === 1
          ? initial.promise
          : Response.json(data)
        : undefined,
    );
    expect(await screen.findByRole('status', { name: skeleton })).toBeTruthy();
    initial.resolve(new Response(null, { status: 502 }));
    expect(await screen.findByText(error)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(text)).toBeTruthy();
  },
);

it('only a manager posts a receipt with a variance', async () => {
  view('/desk/deliveries/DL-TEST', ({ pathname }) =>
    pathname.endsWith('DL-TEST') ? Response.json(delivery) : undefined,
  );
  const received = await screen.findByRole('spinbutton', {
    name: 'Received quantity · Cotton shirt · M',
  });
  fireEvent.change(received, { target: { value: '0' } });
  fireEvent.blur(received);
  expect(await screen.findAllByText('Add a note about the variance.')).toHaveLength(2);
  expect(screen.getByText(/Short 3/)).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Review receipt' }).hasAttribute('disabled')).toBe(
    true,
  );
  expect(screen.getByText(/manager must post this delivery/)).toBeTruthy();
});

it('shows blind count entry and a manager-only approval after review', async () => {
  const data = {
    ...empty,
    total: 1,
    unfiltered: 1,
    groups: ['Eden'],
    rows: [{ slug: 'shirt', size: 'M', name: 'Cotton shirt', brand: 'Eden', category: 'Tops' }],
  };
  const calls = view('/desk/counts?mode=sheet', ({ pathname }, options) => {
    if (pathname === '/api/desk/counts/sheet') return Response.json(data);
    if (pathname === '/api/desk/counts/review' && options?.method === 'POST') {
      expect(JSON.parse(String(options.body))).toEqual({
        lines: [{ slug: 'shirt', size: 'M', counted: 0 }],
      });
      return Response.json(draft);
    }
    if (pathname === '/api/desk/counts/COUNT-TEST') return Response.json(draft);
  });
  const input = await screen.findByRole('spinbutton', { name: 'Count Cotton shirt · M' });
  expect(screen.queryByRole('columnheader', { name: 'Expected' })).toBeNull();
  fireEvent.change(input, { target: { value: '0' } });
  fireEvent.click(screen.getByRole('button', { name: 'Submit for variance review' }));
  expect(await screen.findByText('Count submitted for manager review.')).toBeTruthy();
  expect(
    within(screen.getByRole('table', { name: 'Count variances' })).getByText('-2'),
  ).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Approve count' }).hasAttribute('disabled')).toBe(true);
  expect(calls.mock.calls.some(([path]) => path.includes('/counts/review'))).toBe(true);
});

it('validates gift-card creation fields without submitting', async () => {
  const calls = view('/desk/gift-cards/issue', () => undefined);
  const amount = await screen.findByRole('textbox', { name: 'Amount in dollars' });
  fireEvent.change(amount, { target: { value: '11.992' } });
  fireEvent.blur(amount);
  expect(screen.getAllByText('Enter a gift amount between $0.01 and $100,000.')).toHaveLength(2);
  fireEvent.click(screen.getByRole('button', { name: 'Review gift card' }));
  await waitFor(() =>
    expect(calls.mock.calls.some(([, options]) => options?.method === 'POST')).toBe(false),
  );
});

it('keeps the shift thread visible when the owner list fails', async () => {
  view('/desk/issues/I-TEST', ({ pathname }) => {
    if (pathname === '/api/desk/issues/owners') return new Response(null, { status: 502 });
    if (pathname === '/api/desk/issues/I-TEST') return Response.json({ issue, notes: [] });
  });
  expect(await screen.findByText('Could not find the staff assigned to this shop.')).toBeTruthy();
  expect(screen.getByText('No notes yet.')).toBeTruthy();
  expect(screen.getByRole('textbox', { name: 'Add a note' })).toBeTruthy();
});

it('preserves the intake draft and maps a rejected owner beside the staff selector', async () => {
  view('/desk/requests/new', (url, options) =>
    url.pathname === '/api/desk/requests' && options?.method === 'POST'
      ? Response.json(
          {
            error: {
              code: 'invalid_owner',
              message: 'Choose a local owner.',
              fields: { owner: 'Choose a local owner.' },
            },
          },
          { status: 400 },
        )
      : undefined,
  );
  const submit = await screen.findByRole('button', { name: 'Record request' });
  await waitFor(() => expect(submit.hasAttribute('disabled')).toBe(false));
  fireEvent.click(submit);
  expect(await screen.findAllByText('Enter the customer’s name.')).toHaveLength(2);
  for (const [name, value] of [
    ['Customer name', 'Mina'],
    ['Call-back phone', '718-555-0128'],
    ['Requested piece', 'Jacket'],
    ['First thread note', 'After lunch.'],
  ])
    fireEvent.change(screen.getByLabelText(name), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Record request' }));
  expect(await screen.findAllByText('Choose a local owner.')).toHaveLength(2);
  expect((screen.getByLabelText('Requested piece') as HTMLInputElement).value).toBe('Jacket');
});
it('confirms closure and rolls the outcome back if someone else changed the thread', async () => {
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  const reply = gate();
  view('/desk/requests/CR-TEST', (url, options) =>
    url.pathname === '/api/desk/requests/CR-TEST'
      ? options?.method === 'PATCH'
        ? reply.promise
        : Response.json(callbackView)
      : undefined,
  );
  fireEvent.click(await screen.findByRole('button', { name: 'Close with outcome' }));
  fireEvent.change(screen.getByLabelText('Call-back outcome'), {
    target: { value: 'Discussed the fit.' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Close request' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirm closure' }));
  expect(await screen.findByText('Closed', { exact: true })).toBeTruthy();
  reply.resolve(
    Response.json(
      { error: { code: 'request_changed', message: 'Reload the thread.' } },
      { status: 409 },
    ),
  );
  expect(await screen.findByText('Reload the thread.')).toBeTruthy();
  expect((screen.getByLabelText('Call-back outcome') as HTMLTextAreaElement).value).toBe(
    'Discussed the fit.',
  );
  expect(screen.getByText('Open', { exact: true })).toBeTruthy();
});
