// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { DeskApp } from './DeskApp.tsx';

function deferredResponse() {
  let resolve!: (value: Response) => void;
  const promise = new Promise<Response>((complete) => {
    resolve = complete;
  });
  return { promise, resolve };
}

const asOf = '2027-05-05T18:20:00.000Z';
const counter = {
  place: 'Red Hook, Brooklyn',
  address: '317 Van Brunt Street',
  hours: 'Tue–Sat 11am–7pm',
  today: null,
};
const user = {
  name: 'Edda Wilson',
  email: 'edda@sorenandthorne.com',
  role: 'associate',
  shopId: 'red-hook',
};
const customer = {
  id: 'customer-1',
  name: 'Ada Williams',
  phone: '7185550132',
  email: 'ada@example.net',
};
const facts = { asOf, counter, holdEnds: {}, collections: [] };
const ref = 'ST-TEST';
const line = {
  id: 'line-1',
  slug: 'cotton-shirt',
  size: 'M',
  qty: 1,
  storeId: 'red-hook',
  collectedAt: null,
  releasedAt: null,
  preparedAt: null,
  cancelledAt: null,
};
const reservation = {
  ref,
  name: customer.name,
  phone: customer.phone,
  createdAt: asOf,
  when: 'Later this week',
  items: [line],
};

function setup(
  path: string,
  response: (request: URL, options?: RequestInit) => Response | Promise<Response> | undefined,
) {
  const fetch = vi.fn((address: string, options?: RequestInit) => {
    const url = new URL(address, location.origin);
    const overridden = response(url, options);
    if (overridden) return overridden;
    switch (url.pathname) {
      case '/api/desk/session':
        return Response.json(user, { headers: { 'x-st-dev-login': 'true' } });
      case '/api/desk/counter':
        return Response.json({ asOf, counter });
      case '/api/desk/queue':
        return Response.json([]);
      case '/api/desk/today':
        return Response.json(facts);
      case '/api/web/catalog':
        return Response.json([]);
      case '/api/desk/customers/customer-1/profile':
        return Response.json(customer);
      case '/api/desk/customers/customer-1/notes':
        return Response.json([]);
      case '/api/desk/reservations/ST-TEST/activity':
        return Response.json({ entries: [], total: 0 });
      default:
        return Response.json({}, { status: 404 });
    }
  });
  vi.stubGlobal('fetch', fetch);
  window.history.replaceState(
    null,
    '',
    path + (path.includes('?') ? '&' : '?') + 'now=2027-05-05T14:20',
  );
  const client = new QueryClient();
  render(
    <QueryClientProvider client={client}>
      <BrowserRouter>
        <DeskApp />
      </BrowserRouter>
    </QueryClientProvider>,
  );
  return fetch;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  localStorage.clear();
});

const states = [
  [
    '/desk',
    '/api/desk/queue',
    'Loading reservations…',
    'Could not load the reservation queue.',
    [],
    'No lines to prepare.',
  ],
  [
    '/desk/reservations/ST-TEST',
    '/api/desk/reservations/ST-TEST',
    'Loading reservation…',
    'Could not load this reservation.',
    { reservation: { ...reservation, items: [] }, notes: [], ready: asOf, holdEnds: asOf },
    'There are no lines on this reservation.',
  ],
  [
    '/desk/rail',
    '/api/desk/rail',
    'Loading the hold rail…',
    'Could not load the hold rail.',
    { asOf, lines: [] },
    'No lines on the hold rail.',
  ],
  [
    '/desk/stock?q=shirt',
    '/api/web/catalog',
    'Loading pieces…',
    'Could not load pieces.',
    [],
    'There are no pieces in the catalog yet.',
  ],
  [
    '/desk/customers',
    '/api/desk/customers',
    'Looking up customers…',
    'Could not look up customers.',
    { rows: [], directoryTotal: 0, total: 0 },
    'There are no customers in the directory yet.',
  ],
  [
    '/desk/customers/customer-1',
    '/api/desk/customers/customer-1/reservations',
    'Loading reservations…',
    'Could not load reservations.',
    [],
    'No reservations for this mobile number.',
  ],
  [
    '/desk/day',
    '/api/desk/day',
    'Loading day activity…',
    'Could not load end-of-day activity.',
    { asOf, date: '2027-05-05', groups: { reserved: [], collected: [], released: [] } },
    'No lines reserved on this date.',
  ],
  [
    '/desk/print/picklist',
    '/api/desk/print/picklist',
    'Loading the pick list…',
    'Could not load the pick list.',
    { asOf, lines: [] },
    'No lines on the pick list.',
  ],
] as const;

it.each(states)(
  '%s shows a skeleton, error recovery and empty state',
  async (page, endpoint, loading, error, empty, message) => {
    const pending = deferredResponse();
    let retried = false;
    setup(page, (url) => {
      if (url.pathname !== endpoint) return;
      if (retried) return Response.json(empty);
      retried = true;
      return pending.promise;
    });
    expect(await screen.findByRole('status', { name: loading })).toBeTruthy();
    pending.resolve(
      Response.json(
        { error: { code: 'unavailable', message: 'Backend details' } },
        { status: 502 },
      ),
    );
    expect((await screen.findAllByText(error)).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(message)).toBeTruthy();
  },
);

it('keeps sizes visible when the catalog fails independently', async () => {
  setup('/desk/stock?piece=cotton-shirt', ({ pathname }) => {
    if (pathname === '/api/web/catalog') return new Response(null, { status: 502 });
    if (pathname === '/api/desk/stock')
      return Response.json({
        stock: {
          'cotton-shirt': { 'red-hook': { M: 1 } },
        },
      });
  });
  expect(await screen.findByText('Could not load pieces.')).toBeTruthy();
  const table = await screen.findByRole('table', { name: 'cotton-shirt stock' });
  expect(within(table).getByText('Low stock')).toBeTruthy();
  expect(within(table).getByText('1')).toBeTruthy();
});

it('rolls back a note the server rejects', async () => {
  const failed = deferredResponse();
  const fetch = setup('/desk/reservations/ST-TEST', (url, options) => {
    if (url.pathname.endsWith('/notes') && options?.method === 'POST') return failed.promise;
    if (url.pathname.endsWith('/ST-TEST'))
      return Response.json({ reservation, notes: [], ready: asOf, holdEnds: asOf });
  });
  const add = (await screen.findByRole('textbox', { name: 'Add a note' })) as HTMLTextAreaElement;
  fireEvent.blur(add);
  expect(screen.getByText('Enter a note.')).toBeTruthy();
  fireEvent.change(add, { target: { value: 'Pin the note on the tag.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save note' }));
  expect(await screen.findByText('Pin the note on the tag.', { selector: 'p' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Saving…' }).hasAttribute('disabled')).toBe(true);
  failed.resolve(
    Response.json(
      {
        error: {
          code: 'validation_error',
          message: 'Check your note',
          fields: { body: 'Use a shorter note.' },
        },
      },
      { status: 400 },
    ),
  );
  expect(await screen.findByText('Use a shorter note.')).toBeTruthy();
  expect(add.value).toBe('Pin the note on the tag.');
  expect(screen.queryByText('Pin the note on the tag.', { selector: 'p' })).toBeNull();
  expect(fetch.mock.calls.some(([url]) => url.includes('/notes'))).toBe(true);
});

it('preserves the current form when the sign-in address is rejected', async () => {
  setup('/desk', (url, options) => {
    if (url.pathname === '/api/desk/session')
      return new Response(null, { status: 401, headers: { 'x-st-dev-login': 'true' } });
    if (options?.method === 'POST')
      return Response.json(
        {
          error: {
            code: 'invalid',
            message: 'Check your address.',
            fields: { email: 'Use your staff email.' },
          },
        },
        { status: 400 },
      );
  });
  const email = (await screen.findByRole('textbox', { name: 'Work email' })) as HTMLInputElement;
  fireEvent.change(email, { target: { value: 'edda' } });
  fireEvent.blur(email);
  expect(screen.getByText('Enter a valid work email.')).toBeTruthy();
  fireEvent.change(email, { target: { value: 'edda@example.net' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByText('Use your staff email.')).toBeTruthy());
  expect(email.value).toBe('edda@example.net');
});

it('keeps open reservations navigable when the hold and collection times fail', async () => {
  setup('/desk', ({ pathname }) => {
    if (pathname === '/api/desk/queue') return Response.json([reservation]);
    if (pathname === '/api/desk/today') return new Response(null, { status: 502 });
  });
  expect(await screen.findByText('Could not load hold and collection times.')).toBeTruthy();
  const table = await screen.findByRole('table', { name: 'Open reservations' });
  expect(within(table).getByRole('link', { name: ref })).toBeTruthy();
  expect(within(table).queryByRole('columnheader', { name: 'Hold ends' })).toBeNull();
});

it('opens Stock on every piece and a single match on its sizes', async () => {
  const pieces = ['Rust', 'Chalk'].map((color) => ({
    slug: 'alpaca-beanie-' + color.toLowerCase(),
    name: 'Alpaca Beanie',
    color,
    brand: 'Fjeld',
    category: 'Accessories',
    sizes: ['One size'],
    price: 60,
  }));
  setup('/desk/stock', ({ pathname }) => {
    if (pathname === '/api/web/catalog') return Response.json(pieces);
    if (pathname === '/api/desk/stock')
      return Response.json({
        stock: {
          'alpaca-beanie-rust': { 'red-hook': { 'One size': 2 } },
          'alpaca-beanie-chalk': { 'red-hook': { 'One size': 0 } },
        },
      });
  });
  const list = await screen.findByRole('table', { name: 'Stock by piece and size' });
  expect(within(list).getAllByRole('link', { name: 'Alpaca Beanie' })).toHaveLength(2);
  expect(within(list).getByText('Rust')).toBeTruthy();
  expect(within(list).getByText('Low stock')).toBeTruthy();
  expect(screen.queryByRole('navigation', { name: 'Stock list pagination' })).toBeNull();

  fireEvent.change(screen.getByRole('searchbox', { name: 'Piece name' }), {
    target: { value: 'rust' },
  });
  const piece = await screen.findByRole('table', { name: 'Alpaca Beanie stock' });
  expect(within(piece).getByText('2')).toBeTruthy();
  expect(screen.getByText('Fjeld', { selector: 'dd' })).toBeTruthy();
});

it('counts a single selection in the singular and hides the pager for a short queue', async () => {
  setup('/desk', ({ pathname }) => {
    if (pathname === '/api/desk/queue') return Response.json([reservation]);
    if (pathname === '/api/desk/today')
      return Response.json({ ...facts, holdEnds: { [ref]: '2027-05-07T20:00:00.000Z' } });
  });
  fireEvent.click(await screen.findByRole('checkbox', { name: 'Select reservation ' + ref }));
  expect(screen.getByText('1 reservation selected')).toBeTruthy();
  expect(screen.queryByRole('navigation', { name: 'To prepare pagination' })).toBeNull();
});

it('asks for three digits before looking up a short number', async () => {
  const fetch = setup('/desk/customers?q=12', () => undefined);
  expect(await screen.findByText('Enter at least three digits.')).toBeTruthy();
  expect(fetch.mock.calls.some(([address]) => address.startsWith('/api/desk/customers'))).toBe(
    false,
  );
});

it('shows a missing page inside the desk with a way back to Today', async () => {
  setup('/desk/nothing-here', () => undefined);
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Go to Today' })).toBeTruthy();
  expect(screen.getByRole('navigation', { name: 'Shop Desk' })).toBeTruthy();
});

it('explains under the field when an address has no Shop Desk access', async () => {
  setup('/desk', (url, options) => {
    if (url.pathname === '/api/desk/session')
      return new Response(null, { status: 401, headers: { 'x-st-dev-login': 'true' } });
    if (options?.method === 'POST')
      return Response.json(
        { error: { code: 'forbidden', message: 'Access denied' } },
        { status: 403 },
      );
  });
  const email = await screen.findByRole('textbox', { name: 'Work email' });
  fireEvent.change(email, { target: { value: 'sofie@sorenandthorne.com' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('This address doesn’t have Shop Desk access.')).toBeTruthy();
  expect(screen.queryByText('Access denied')).toBeNull();
  fireEvent.change(email, { target: { value: 'office@example.net' } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('This address cannot sign in here.')).toBeTruthy();
  expect(screen.queryByText('This address doesn’t have Shop Desk access.')).toBeNull();
});
