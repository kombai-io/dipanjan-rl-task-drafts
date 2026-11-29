// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { Product } from '@st/shared/contracts/catalog';
import type { OfficeBrand, OfficeCollection } from '@st/shared/contracts/office-catalog';
import type { MediaRow } from '@st/shared/contracts/media';
import type { TranslationField } from '@st/shared/contracts/translation';
import {
  BrandPage,
  CollectionPage,
  ProductPage,
  ProductsPage,
  SizesPage,
  VariantsPage,
} from './pages.tsx';
import { MediaLibrary } from './MediaLibrary.tsx';
import { MerchGrid } from './MerchGrid.tsx';
import { TranslationWorkbench } from './TranslationWorkbench.tsx';

function piece(slug: string, fields: Partial<Product> = {}): Product {
  return {
    slug,
    name: 'Wool Coat',
    brand: 'Halden',
    category: 'Outerwear',
    color: 'Camel',
    swatch: '#a8835b',
    price: 890,
    sizes: ['XS', 'S', 'M'],
    image: '/images/products/' + slug + '.jpg',
    isNew: false,
    description: 'A coat.',
    details: ['Wool'],
    materials: 'Wool',
    care: 'Dry clean',
    origin: 'Sweden',
    spanish: {
      name: 'Abrigo de lana',
      color: 'Camello',
      description: 'Un abrigo.',
      details: ['Lana'],
      materials: 'Lana',
      care: 'Limpieza en seco',
      origin: 'Suecia',
    },
    ...fields,
  } as Product;
}
const catalog = [
  piece('wool-coat'),
  piece('linen-shirt', {
    name: 'Linen Shirt',
    brand: 'Ask & Embla',
    category: 'Shirts',
    color: 'Ecru',
    price: 165,
    isNew: true,
  }),
  piece('silk-skirt', { name: 'Silk Skirt', category: 'Skirts', color: 'Ink', price: 240 }),
];
const halden: OfficeBrand = {
  id: 'halden',
  name: 'Halden',
  city: 'Gothenburg',
  country: 'SE',
  online: true,
  note: 'Denim from Okayama.',
  spanishNote: 'Denim de Okayama.',
};

type Handler = (url: URL, init?: RequestInit) => unknown;
function serve(routes: Record<string, Handler | unknown>) {
  const calls: { url: URL; init?: RequestInit }[] = [];
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    const url = new URL(input, 'http://shop.local');
    calls.push({ url, init });
    const path = url.pathname.slice('/api/office/'.length);
    const answer = routes[path];
    if (answer === undefined)
      return Response.json({ error: { message: 'Missing.' } }, { status: 404 });
    return Response.json(typeof answer === 'function' ? (answer as Handler)(url, init) : answer);
  });
  return calls;
}

function Where() {
  const { pathname, search } = useLocation();
  return <output aria-label="Location">{pathname + search}</output>;
}

function mount(address: string, route: string, node: ReactNode, extra: ReactNode = null) {
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(
    <QueryClientProvider client={cache}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path={route} element={node} />
          {extra}
          <Route path="*" element={null} />
        </Routes>
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('lists products in one table with photo, swatch, sizes, right-hand prices and brand links', async () => {
  serve({ 'catalog/products': catalog });
  mount('/office/catalog/products', '/office/catalog/products', <ProductsPage />);
  const table = await screen.findByRole('table', { name: 'Catalog' });
  const headings = within(table)
    .getAllByRole('columnheader')
    .map((cell) => cell.textContent);
  expect(headings).toEqual(['Photo', 'Product', 'Brand', 'Colour', 'Swatch', 'Sizes', 'Price']);
  const row = within(table).getByRole('row', { name: /Linen Shirt/ });
  expect(within(row).getByRole('link', { name: 'Linen Shirt' }).getAttribute('href')).toBe(
    '/office/catalog/products/linen-shirt',
  );
  expect(within(row).getByRole('link', { name: 'Ask & Embla' }).getAttribute('href')).toBe(
    '/office/catalog/brands/ask-embla',
  );
  expect(within(row).getByText('$165')).toBeTruthy();
  expect(within(row).getByText('XS, S, M')).toBeTruthy();
  expect(within(row).getByText('#a8835b')).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'Variants' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Sizes' })).toBeNull();
});

it.each([
  ['/office/catalog/variants', <VariantsPage key="variants" />],
  ['/office/catalog/sizes', <SizesPage key="sizes" />],
])('%s opens the products table', async (address, node) => {
  serve({ 'catalog/products': catalog });
  mount(
    address,
    address,
    node,
    <Route path="/office/catalog/products" element={<ProductsPage />} />,
  );
  expect(await screen.findByRole('table', { name: 'Catalog' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Swatch' })).toBeTruthy();
  expect(screen.getByRole('columnheader', { name: 'Sizes' })).toBeTruthy();
  expect(screen.getByLabelText('Location').textContent).toBe('/office/catalog/products');
});

it('edits a brand country by name, lists its pieces and only guards unsaved edits', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const calls = serve({
    'catalog/brands/halden': (_url: URL, init?: RequestInit) =>
      init?.method === 'PUT'
        ? { id: 'halden', revision: 2, record: JSON.parse(String(init.body)).record }
        : { id: 'halden', revision: 1, record: halden },
    'catalog/products': catalog,
  });
  mount('/office/catalog/brands/halden', '/office/catalog/brands/:id', <BrandPage />);
  const country = (await screen.findByLabelText('Country')) as HTMLSelectElement;
  expect(country.value).toBe('SE');
  expect(country.selectedOptions[0].textContent).toBe('Sweden');
  const pieces = await screen.findByRole('table', { name: /Pieces/ });
  expect(
    within(pieces)
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['Wool Coat', 'Silk Skirt']);
  expect(within(pieces).getByText('$890')).toBeTruthy();
  expect(within(pieces).queryByText('Linen Shirt')).toBeNull();

  fireEvent.change(country, { target: { value: 'IS' } });
  fireEvent.click(screen.getByRole('link', { name: 'Brands' }));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText('Location').textContent).toBe('/office/catalog/brands/halden');

  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByText('Changes saved.')).toBeTruthy();
  const saved = calls.find((call) => call.init?.method === 'PUT')!;
  expect(JSON.parse(String(saved.init!.body)).record.country).toBe('IS');
  fireEvent.click(screen.getByRole('link', { name: 'Wool Coat' }));
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText('Location').textContent).toBe('/office/catalog/products/wool-coat');
});

it('shows the pieces a collection rule includes as the rule changes', async () => {
  const collection: OfficeCollection = {
    id: 'skirts',
    title: 'Skirts',
    spanishTitle: 'Faldas',
    rule: 'category',
    categories: ['Skirts'],
  };
  serve({
    'catalog/collections/skirts': { id: 'skirts', revision: 0, record: collection },
    'catalog/products': catalog,
  });
  mount(
    '/office/catalog/collections/skirts',
    '/office/catalog/collections/:id',
    <CollectionPage />,
  );
  const included = await screen.findByRole('table', { name: /Pieces this rule includes/ });
  expect(
    within(included)
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['Silk Skirt']);
  expect(
    within(included)
      .getAllByRole('columnheader')
      .map((cell) => cell.textContent),
  ).toEqual(['Piece', 'Price']);
  fireEvent.click(screen.getByRole('checkbox', { name: 'Shirts' }));
  expect(
    within(included)
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['Linen Shirt', 'Silk Skirt']);
  fireEvent.change(screen.getByLabelText('Choose what belongs in this collection'), {
    target: { value: 'new' },
  });
  expect(
    within(included)
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['Linen Shirt']);
});

it('pairs English and Spanish copy and orders sizes as chips', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const calls = serve({
    'catalog/products/wool-coat': (_url: URL, init?: RequestInit) => ({
      id: 'wool-coat',
      revision: init?.method === 'PUT' ? 2 : 1,
      record: catalog[0],
    }),
    'catalog/products': catalog,
  });
  mount('/office/catalog/products/wool-coat', '/office/catalog/products/:slug', <ProductPage />);
  const english = await screen.findByLabelText('English product name');
  const spanish = screen.getByLabelText('Spanish product name');
  const description = screen.getByLabelText('English description');
  expect(english.compareDocumentPosition(spanish) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(
    spanish.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'Wool Coat' })).toBeTruthy();

  fireEvent.click(screen.getByRole('link', { name: 'Sizes' }));
  const list = await screen.findByRole('list', { name: 'Sizes in display order' });
  const sizes = () =>
    within(list)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
  expect(sizes()).toEqual(['XS', 'S', 'M']);
  fireEvent.click(screen.getByRole('button', { name: 'Move M earlier' }));
  fireEvent.click(screen.getByRole('button', { name: 'Remove XS' }));
  const add = screen.getByLabelText('Add a size');
  fireEvent.change(add, { target: { value: 's' } });
  fireEvent.keyDown(add, { key: 'Enter' });
  expect(screen.getByText('s is already in the list.')).toBeTruthy();
  fireEvent.change(add, { target: { value: 'L' } });
  fireEvent.keyDown(add, { key: 'Enter' });
  expect(sizes()).toEqual(['M', 'S', 'L']);
  expect(calls.some((call) => call.init?.method === 'PUT')).toBe(false);
  fireEvent.click(screen.getByRole('link', { name: 'Products' }));
  expect(confirm).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
  await screen.findByText('Changes saved.');
  const saved = calls.find((call) => call.init?.method === 'PUT')!;
  expect(JSON.parse(String(saved.init!.body)).record).toEqual({
    section: 'sizes',
    sizes: ['M', 'S', 'L'],
  });
});

it('fills an image path from the media library and counts it as an edit', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open');
  };
  const photo: MediaRow = {
    path: '/images/editorial/editorial-hands.jpg',
    version: 0,
    replacement: '/images/editorial/editorial-hands.jpg',
    preset: null,
    en: 'Hands at the studio table',
    es: 'Manos en la mesa',
    uses: [],
  };
  serve({
    'catalog/products/wool-coat': { id: 'wool-coat', revision: 1, record: catalog[0] },
    'catalog/products': catalog,
    'work/media': { rows: [photo], total: 1, page: 1, choices: [photo.path] },
  });
  mount(
    '/office/catalog/products/wool-coat?tab=images',
    '/office/catalog/products/:slug',
    <ProductPage />,
  );
  fireEvent.click(
    await screen.findByRole('button', { name: 'Choose from library for the primary image' }),
  );
  fireEvent.click(await screen.findByRole('button', { name: /editorial-hands\.jpg/ }));
  expect((screen.getByLabelText('Primary image path') as HTMLInputElement).value).toBe(photo.path);
  fireEvent.click(screen.getByRole('link', { name: 'Products' }));
  expect(confirm).toHaveBeenCalledTimes(1);
});

it('opens a photograph beside its alt text with links to the editors that use it', async () => {
  const row: MediaRow = {
    path: '/images/products/wool-coat.jpg',
    version: 0,
    replacement: '/images/products/wool-coat.jpg',
    preset: null,
    en: 'A camel coat',
    es: 'Un abrigo camello',
    uses: [
      {
        label: 'Wool Coat · primary',
        route: '/product/wool-coat',
        record: { type: 'product', id: 'wool-coat' },
      },
      {
        label: 'A glass before dinner',
        route: '/journal/a-glass-before-dinner',
        record: { type: 'journal', id: 'a-glass-before-dinner' },
      },
      { label: 'Home · Coat', route: '/' },
    ],
  };
  serve({ 'work/media': { rows: [row], total: 1, page: 1, choices: [row.path] } });
  mount('/office/catalog/images', '/office/catalog/images', <MediaLibrary />);
  const open = await screen.findByRole('button', { name: 'wool-coat.jpg' });
  expect(open.closest('td')!.textContent).toBe('wool-coat.jpg/images/products/');
  fireEvent.click(open);
  const editor = screen.getByRole('region', { name: 'Edit photograph' });
  expect(within(editor).getByLabelText('English alternative text').tagName).toBe('TEXTAREA');
  expect(
    within(editor).getByRole('link', { name: 'Wool Coat · primary' }).getAttribute('href'),
  ).toBe('/office/catalog/products/wool-coat?tab=images');
  expect(
    within(editor).getByRole('link', { name: 'A glass before dinner' }).getAttribute('href'),
  ).toBe('/office/content/journal/a-glass-before-dinner');
  expect(within(editor).queryByRole('link', { name: 'Home · Coat' })).toBeNull();
  expect(within(editor).getByText('Home · Coat')).toBeTruthy();
  expect(within(editor).getByRole('button', { name: 'Save photograph' }).className).toBe('btn');
  expect(within(editor).getByRole('button', { name: 'Close photograph' }).className).toBe(
    'btn-outline',
  );
});

it('keeps the merchandising stock columns and shows money, editor links and a toolbar import', async () => {
  serve({
    'work/merch': {
      products: [
        {
          slug: 'wool-coat',
          name: 'Wool Coat',
          brand: 'Halden',
          sizes: ['S'],
          price: 285,
          isNew: false,
          collections: [],
          arrivalDate: null,
          featuredOrder: null,
          version: 0,
        },
      ],
      collections: [{ id: 'winter-edit', title: 'The winter edit' }],
      last: null,
    },
    'work/merch/stock': {
      stock: { 'wool-coat': { 'red-hook': { S: 2 }, greenpoint: { S: 1 } } },
      shops: [
        { id: 'red-hook', name: 'Red Hook' },
        { id: 'greenpoint', name: 'Greenpoint' },
      ],
    },
  });
  mount('/office/catalog/merchandising', '/office/catalog/merchandising', <MerchGrid />);
  const table = await screen.findByRole('table', { name: 'Products by size' });
  await within(table).findByRole('button', { name: 'Greenpoint' });
  const row = within(table).getByRole('row', { name: /Wool Coat/ });
  expect(within(row).getByRole('link', { name: 'Wool Coat' }).getAttribute('href')).toBe(
    '/office/catalog/products/wool-coat',
  );
  expect(
    within(row)
      .getAllByRole('cell')
      .map((cell) => cell.textContent)
      .slice(1),
  ).toEqual(['Wool Coat', 'Halden', 'S', '$285', '', '—', '—', '—', '2', '1']);
  const tools = screen.getByRole('region', { name: 'Grid tools' });
  expect(within(tools).getByRole('button', { name: 'Export CSV' }).className).toBe('btn-outline');
  expect(screen.queryByText('Import catalog CSV')).toBeNull();
  fireEvent.click(within(tools).getByRole('button', { name: 'Import CSV' }));
  expect(screen.getByText('Import catalog CSV')).toBeTruthy();
  expect(screen.queryByText(/winter-edit/)).toBeNull();
  fireEvent.change(screen.getByLabelText('Bulk edit field'), { target: { value: 'collections' } });
  expect(screen.getByText('Manual collections: The winter edit (winter-edit)')).toBeTruthy();
});

const field = (kind: TranslationField['kind'], status: TranslationField['status']) =>
  ({
    key: kind + '/one/title',
    kind,
    id: 'one',
    label: 'One',
    field: 'title',
    en: 'One',
    es: status === 'Missing Spanish' ? '' : 'Uno',
    stamp: 'a'.repeat(64),
    status,
    limit: 160,
    multiline: false,
  }) satisfies TranslationField;

it.each([
  ['/office/catalog/translations', 'catalog', 'lookbook', ['Product', 'Brand', 'Collection']],
  ['/office/content/translations', 'content', 'brand', ['Journal post', 'Event', 'Lookbook']],
])(
  '%s opens on its own record types with a missing Spanish filter',
  async (address, area, other, kinds) => {
    const calls = serve({
      'work/translations': (url: URL) => ({
        rows: [field(area === 'catalog' ? 'product' : 'event', 'Missing Spanish')],
        total: 1,
        page: 1,
        available: 10,
        missing: url.searchParams.get('kind') ? 1 : 4,
      }),
    });
    mount(address + '?kind=' + other, address, <TranslationWorkbench />);
    const quick = await screen.findByRole('button', { name: 'Missing Spanish (4)' });
    const type = screen.getByLabelText('Record type') as HTMLSelectElement;
    expect([...type.options].slice(1).map((option) => option.textContent)).toEqual(kinds);
    const request = () => calls[calls.length - 1].url.searchParams;
    expect(request().get('area')).toBe(area);
    expect(request().get('kind')).toBeNull();
    expect(quick.getAttribute('aria-pressed')).toBe('false');
    fireEvent.click(quick);
    await waitFor(() => expect(request().get('status')).toBe('Missing Spanish'));
    expect(
      screen.getByRole('button', { name: 'Missing Spanish (4)' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(screen.getByLabelText('Location').textContent).toContain('status=Missing+Spanish');
  },
);
