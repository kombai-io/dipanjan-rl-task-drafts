// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DeskApp } from './DeskApp.tsx';

const employee = {
  name: 'Maya Lindqvist',
  email: 'maya@sorenandthorne.com',
  role: 'manager',
  shopId: 'red-hook',
};
const stamp = '2026-02-06T14:40';
const today = {
  asOf: '2026-02-06T19:40:00.000Z',
  counter: {
    place: 'Red Hook, Brooklyn',
    address: '317 Van Brunt Street, Brooklyn, NY 11231',
    hours: 'Tue–Sat 11am–7pm, Sun 12pm–6pm, closed Mon',
    today: { from: '2026-02-06T16:00:00.000Z', to: '2026-02-07T00:00:00.000Z' },
  },
  holdEnds: { 'ST-ABCD': '2026-02-06T20:30:00.000Z' },
  collections: [],
};

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

function renderDesk(path: string) {
  window.history.replaceState(null, '', path);
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <BrowserRouter>
        <DeskApp />
      </BrowserRouter>
    </QueryClientProvider>,
  );
}

// Sign-in runs several requests in turn, so allow for a slow machine.
const slow = { timeout: 10_000 };

it('opens the queue after a staff link signs in and returns to sign-in on logout', async () => {
  vi.stubEnv('TZ', 'America/Los_Angeles');
  expect(new Date(2026, 1, 6, 14, 40).toISOString()).toBe('2026-02-06T22:40:00.000Z');
  let signedIn = false;
  const fetch = vi.fn(async (address: string, options?: RequestInit) => {
    const url = new URL(address, location.origin);
    expect(url.searchParams.get('asOf')).toBe(stamp);
    if (url.pathname === '/api/desk/session') {
      return Response.json(signedIn ? employee : { error: 'Sign in' }, {
        status: signedIn ? 200 : 401,
        headers: { 'x-st-dev-login': 'true' },
      });
    }
    if (url.pathname === '/api/desk/dev-login') {
      expect(options?.method).toBe('POST');
      expect(JSON.parse(String(options?.body))).toEqual({ email: employee.email });
      signedIn = true;
      return Response.json(employee);
    }
    if (url.pathname === '/api/desk/logout') {
      expect(options?.method).toBe('POST');
      signedIn = false;
      return new Response(null, { status: 204 });
    }
    expect(signedIn).toBe(true);
    if (url.pathname === '/api/desk/counter')
      return Response.json({ asOf: today.asOf, counter: today.counter });
    if (url.pathname === '/api/desk/today') return Response.json(today);
    if (url.pathname === '/api/web/catalog')
      return Response.json([{ slug: 'cotton-shirt', name: 'Cotton Shirt' }]);
    expect(url.pathname).toBe('/api/desk/queue');
    const item = {
      slug: 'cotton-shirt',
      qty: 2,
      size: 'M',
      collectedAt: null,
      releasedAt: null,
      cancelledAt: null,
    };
    return Response.json([
      {
        ref: 'ST-ABCD',
        name: 'Ada Hale',
        createdAt: '2026-02-04T13:30:00-05:00',
        items: [
          { ...item, id: 'first', storeId: 'red-hook', preparedAt: null },
          { ...item, id: 'second', storeId: 'red-hook', preparedAt: '2026-02-05T12:00:00-05:00' },
        ],
      },
    ]);
  });
  vi.stubGlobal('fetch', fetch);

  renderDesk('/desk/dev-login?as=' + encodeURIComponent(employee.email) + '&now=' + stamp);
  const summary = await screen.findByRole('navigation', { name: 'Today’s queue' }, slow);
  expect(location.pathname).toBe('/desk');
  await screen.findByText('Today 11am–7pm', undefined, slow);
  expect(screen.getByText('Red Hook, Brooklyn')).toBeTruthy();
  expect(screen.getByText('Today 11am–7pm')).toBeTruthy();
  expect(screen.getByText(employee.name)).toBeTruthy();
  expect(within(summary).getByRole('link', { name: '1 To prepare' })).toBeTruthy();
  expect(within(summary).getByRole('link', { name: '1 On the rail' })).toBeTruthy();
  expect(within(summary).getByRole('link', { name: '0 Collected today' })).toBeTruthy();
  expect(within(summary).getByRole('link', { name: '0 Past their hold' })).toBeTruthy();
  fireEvent.click(within(summary).getByRole('link', { name: '1 On the rail' }));
  const rail = await screen.findByRole('table', { name: 'On the rail' }, slow);
  expect(await within(rail).findByText('Cotton Shirt', undefined, slow)).toBeTruthy();
  expect(within(rail).getByText('Friday 6 February, 3:30pm')).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('textbox', { name: 'Work email' }, slow)).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Today' })).toBeNull();
}, 30_000);

it('keeps the link and queue unavailable when staff development sign-in is disabled', async () => {
  const fetch = vi.fn(async () =>
    Response.json(
      { error: 'Sign in' },
      {
        status: 401,
        headers: { 'x-st-dev-login': 'false' },
      },
    ),
  );
  vi.stubGlobal('fetch', fetch);

  renderDesk('/desk/dev-login?now=2026-11-20T12:00&as=' + encodeURIComponent(employee.email));
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeTruthy();
  await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
  expect(screen.queryByRole('heading', { name: 'Today' })).toBeNull();
});
