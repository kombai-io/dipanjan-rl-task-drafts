// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Product } from '@st/shared/contracts/catalog';
import i18n from '../../i18n/index.ts';
import { Shell } from '../../layout/Shell.tsx';
import { Account } from '../account/Account.tsx';
import { ProductPage } from '../product/ProductPage.tsx';
import { Lookup } from '../reservations/Lookup.tsx';
import { Listing } from './Listing.tsx';

const stamp = '2026-11-18T14:20';
const profile = {
  id: 'customer-1',
  name: 'Nora Berg',
  email: 'nora@example.net',
  phone: '+1 (718) 555-0241',
  locale: 'en',
  homeShop: 'red-hook',
};
const base: Product = {
  slug: 'lambswool-knit',
  name: 'Lambswool knit',
  brand: 'Studio',
  color: 'Oat',
  swatch: '#aaa',
  price: 140,
  category: 'Knitwear',
  isNew: false,
  sizes: ['S', 'M'],
  description: 'A warm knit',
  details: ['Ribbed cuffs'],
  materials: 'Wool',
  care: 'Dry flat',
  origin: 'Norway',
  image: '/lambswool-knit.jpg',
};
const other: Product = {
  ...base,
  slug: 'wool-jacket',
  name: 'Wool jacket',
  color: 'Ink',
  category: 'Outerwear',
  isNew: true,
};
const stock = {
  [base.slug]: { 'fort-greene': { S: 0, M: 3 } },
  [other.slug]: { 'fort-greene': { M: 0 } },
};
const bodyFields = {
  name: 'Nora Berg',
  phone: '+1 (718) 555-0241',
  email: 'nora@example.net',
  when: 'Tomorrow, from 11am',
  locale: 'en',
  items: [{ slug: base.slug, size: 'M', storeId: 'fort-greene', qty: 1 }],
};

function initialize(loggedIn = false) {
  let active = loggedIn;
  const calls = vi.fn(async (path: string, options?: RequestInit) => {
    const url = new URL(path, location.origin);
    expect(url.searchParams.get('asOf')).toBe(stamp);
    const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { 'content-type': 'application/json', ...headers },
      });
    if (url.pathname === '/api/web/catalog') return json([base, other]);
    if (url.pathname === '/api/web/catalog/' + base.slug) return json(base);
    if (url.pathname === '/api/web/stock') return json({ asOf: '2026-11-18T19:20:00.000Z', stock });
    if (url.pathname === '/api/web/session')
      return json(active ? profile : {}, active ? 200 : 401, { 'x-st-dev-login': 'true' });
    if (url.pathname === '/api/web/dev-login') {
      expect(JSON.parse(String(options?.body))).toEqual({ email: profile.email });
      active = true;
      return json(profile);
    }
    if (url.pathname === '/api/web/logout') {
      active = false;
      return new Response(null, { status: 204 });
    }
    if (url.pathname === '/api/web/wishlist') return json({ slugs: [], items: [] });
    if (url.pathname === '/api/web/reservations') {
      expect(JSON.parse(String(options?.body))).toEqual({ ...bodyFields, at: stamp });
      return json({ ref: 'ST-T4JS', code: 'u6h3pd', createdAt: '2026-11-18T19:20:00.000Z' }, 201);
    }
    if (
      url.pathname === '/api/web/reservations/ST-T4JS' &&
      url.searchParams.get('code') === 'u6h3pd'
    ) {
      return json({
        ...bodyFields,
        ref: 'ST-T4JS',
        code: 'u6h3pd',
        createdAt: '2026-11-18T19:20:00.000Z',
        items: [
          {
            ...bodyFields.items[0],
            id: 'ST-T4JS-1',
            preparedAt: null,
            collectedAt: null,
            releasedAt: null,
            cancelledAt: null,
          },
        ],
      });
    }
    throw new Error('Unexpected request ' + url.pathname);
  });
  vi.stubGlobal('fetch', calls);
  return calls;
}

function browse(path: string) {
  const url = new URL(path, location.origin);
  url.searchParams.set('now', stamp);
  history.replaceState(null, '', url);
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const view = render(
    <QueryClientProvider client={cache}>
      <MemoryRouter initialEntries={[url.pathname + url.search]}>
        <Shell>
          <Routes>
            <Route path="/shop" element={<Listing mode="shop" />} />
            <Route path="/product/:slug" element={<ProductPage />} />
            <Route path="/reservations" element={<Lookup />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/dev-login" element={<Account dev />} />
          </Routes>
        </Shell>
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { ...view, cache };
}

beforeEach(async () => {
  await i18n.changeLanguage('en');
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});

it('uses the selected shop to count cards and size facets', async () => {
  initialize();
  browse('/shop?store=fort-greene');
  expect(await screen.findByRole('heading', { name: base.name })).toBeTruthy();
  expect(screen.queryByRole('heading', { name: other.name })).toBeNull();
  expect(screen.getByText('1 item')).toBeTruthy();
  expect(screen.getByText('1–1 of 1')).toBeTruthy();
  expect(screen.getByText(/Everything you see is in our Fort Greene shop/)).toBeTruthy();
  const shopper = userEvent.setup();
  await shopper.click(screen.getByRole('button', { name: 'Filter' }));
  const sizes = within(screen.getByRole('group', { name: 'Size in stock' }));
  expect(sizes.getByRole('checkbox', { name: 'M (1)' })).toBeTruthy();
  expect(sizes.queryByRole('checkbox', { name: /S/ })).toBeNull();
});

it('links a successful hold to the guest lookup', async () => {
  const api = initialize(true);
  const page = browse('/product/' + base.slug + '?store=fort-greene');
  const shopper = userEvent.setup();
  expect(await screen.findByText('Collect at Fort Greene')).toBeTruthy();
  await shopper.click(await screen.findByRole('radio', { name: 'S, not in the shop right now' }));
  expect(screen.getByText('S isn’t on the rail right now.')).toBeTruthy();
  expect(
    (screen.getByRole('button', { name: 'Add to pickup cart' }) as HTMLButtonElement).disabled,
  ).toBe(true);
  expect(screen.getByRole('button', { name: 'Email me' })).toBeTruthy();
  await shopper.click(screen.getByRole('radio', { name: 'Size M' }));
  expect(screen.getByText('3 in M in the shop · ready today from 4:20pm')).toBeTruthy();
  await shopper.click(screen.getByRole('button', { name: 'Add to pickup cart' }));
  const tray = within(screen.getByRole('dialog'));
  expect(tray.getByText('Size M', { exact: false })).toBeTruthy();
  expect(tray.getAllByRole('radio').map((radio) => (radio as HTMLInputElement).value)).toEqual([
    'Today, after 3pm',
    'Tomorrow, from 11am',
    'Later this week',
  ]);
  expect((tray.getByLabelText('Email (optional)') as HTMLInputElement).value).toBe(profile.email);
  expect((tray.getByLabelText('Name') as HTMLInputElement).value).toBe(profile.name);
  expect((tray.getByLabelText('Mobile, for a text') as HTMLInputElement).value).toBe(profile.phone);
  await shopper.click(tray.getByRole('radio', { name: 'Tomorrow from 11am' }));
  await shopper.click(tray.getByRole('button', { name: 'Reserve for pickup' }));
  expect(
    await tray.findByText(
      "Thanks, Nora. 1 piece on hold for tomorrow, from 11am, reference ST-T4JS. We'll text you when it's ready at the counter.",
    ),
  ).toBeTruthy();
  const link = tray.getByRole('link', { name: 'Check your reservation' }).getAttribute('href')!;
  expect(link).toBe('/reservations?ref=ST-T4JS&code=u6h3pd');
  page.unmount();
  initialize();
  browse(link);
  expect(await screen.findByText('Reference ST-T4JS · for Nora')).toBeTruthy();
  expect(screen.getByText('We’re getting it ready')).toBeTruthy();
  expect(api.mock.calls.filter(([path]) => path.startsWith('/api/web/reservations?')).length).toBe(
    1,
  );
});

// Sign-in runs several requests in turn, so allow for a slow machine.
const slow = { timeout: 10_000 };

it('signs a customer in from the account link and clears their session on sign-out', async () => {
  initialize();
  browse('/account/dev-login?as=' + encodeURIComponent(profile.email));
  expect(await screen.findByRole('heading', { name: 'Hello, Nora Berg' }, slow)).toBeTruthy();
  await userEvent.setup().click(await screen.findByRole('button', { name: 'Sign out' }, slow));
  expect(await screen.findByRole('button', { name: 'Sign in' }, slow)).toBeTruthy();
}, 30_000);

it('a shop link with a search term filters the listing', async () => {
  initialize();
  const view = browse('/shop?store=fort-greene&q=Studio+Oat');
  expect(await screen.findByRole('heading', { name: 'Search: “Studio Oat”' })).toBeTruthy();
  expect(await screen.findByRole('heading', { name: base.name })).toBeTruthy();
  view.unmount();

  browse('/shop?store=fort-greene&q=Jacket');
  expect(await screen.findByText('Nothing matches those filters.')).toBeTruthy();
  expect(screen.queryByRole('heading', { name: other.name })).toBeNull();
});
