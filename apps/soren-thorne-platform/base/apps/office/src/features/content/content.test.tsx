// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { OfficeEvent, OfficePost } from '@st/shared/contracts/office-catalog';
import type { Lookbook } from '@st/shared/contracts/lookbook';
import { EventPage, EventsPage, JournalPage, PostPage } from './pages.tsx';
import { LookbookStudio } from './LookbookStudio.tsx';
import { EventAttendance } from '../work/EventAttendance.tsx';

type Call = { path: string; method: string; body: unknown };
const post: OfficePost = {
  slug: 'window-notes',
  date: '2099-03-02',
  title: 'Window notes',
  author: 'Kat Ruiz',
  image: '/images/editorial/the-coat-rail.jpg',
  alt: 'Coats on a rail',
  summary: 'New linen in the window.',
  body: ['The linen arrived.'],
  spanish: { title: 'Notas del escaparate', summary: 'Lino nuevo.', alt: 'Abrigos' },
};
const event: OfficeEvent = {
  slug: 'linen-evening',
  date: '2099-03-12',
  time: '7pm',
  title: 'Linen evening',
  shopId: 'red-hook',
  note: 'Try the new linen.',
  spanish: { title: 'Tarde de lino', note: 'Prueba el lino.' },
};
const shops = [
  { id: 'red-hook', name: 'Red Hook' },
  { id: 'greenpoint', name: 'Greenpoint' },
];
const edition = (record: unknown, state = 'draft', version = 1) => ({
  version,
  at: '2099-02-20T15:00:00.000Z',
  actor: 'kat@sorenandthorne.com',
  action: state === 'published' ? 'publish' : state,
  value: { record, state, schedule: null, publishedVersion: 0 },
});

function Where() {
  const { pathname } = useLocation();
  return <output aria-label="Address">{pathname}</output>;
}
function mount(node: ReactNode, address: string, route: string) {
  const cache = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  return render(
    <QueryClientProvider client={cache}>
      <MemoryRouter initialEntries={[address]}>
        <Routes>
          <Route path={route} element={node} />
          <Route path="*" element={null} />
        </Routes>
        <Where />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
/** Answers by path and method; records every request. */
function serve(answers: Record<string, unknown | ((call: Call) => Response)>) {
  const calls: Call[] = [];
  vi.stubGlobal('fetch', async (input: string, init?: RequestInit) => {
    const url = new URL(input, 'http://shop.local');
    const path = url.pathname.slice('/api/office/'.length);
    const method = init?.method ?? 'GET';
    const call = { path, method, body: init?.body ? JSON.parse(String(init.body)) : undefined };
    calls.push(call);
    const answer = answers[method + ' ' + path];
    if (typeof answer === 'function') return answer(call);
    return answer === undefined
      ? Response.json({ error: { message: 'Not found.' } }, { status: 404 })
      : Response.json(answer);
  });
  return calls;
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('lists journal posts with their status and Spanish body, and starts a new post', async () => {
  serve({
    'GET content/journal': [
      { id: post.slug, revision: 0, record: post, status: 'draft', published: false },
      {
        id: 'the-coat-rail',
        revision: 2,
        record: { ...post, slug: 'the-coat-rail', title: 'Maren’s coats', spanish: post.spanish },
        status: 'scheduled',
        published: true,
      },
      {
        id: 'folding',
        revision: 0,
        record: {
          ...post,
          slug: 'folding',
          title: 'Folding the knitwear',
          spanish: { ...post.spanish, body: ['Doblamos.'] },
        },
        status: 'published',
        published: true,
      },
    ],
  });
  mount(<JournalPage />, '/office/content/journal', '/office/content/journal');
  const table = await screen.findByRole('table', { name: 'Journal posts' });
  const rows = within(table).getAllByRole('row');
  expect(within(rows[1]).getByText('Draft')).toBeTruthy();
  expect(within(rows[2]).getByText('Scheduled')).toBeTruthy();
  expect(within(rows[3]).getByText('Published')).toBeTruthy();
  expect(within(rows[1]).getByText('Missing')).toBeTruthy();
  expect(within(rows[3]).getByText('Done')).toBeTruthy();
  expect(screen.queryByText('English body')).toBeNull();
  expect(screen.getByRole('link', { name: 'New post' }).getAttribute('href')).toBe(
    '/office/content/journal/new',
  );
});

it('opens a draft post on its draft and saves drafts and schedules from one row', async () => {
  const calls = serve({
    'GET content/journal/window-notes': {
      id: post.slug,
      revision: 0,
      record: post,
      status: 'draft',
      published: false,
    },
    'GET work/studio/journal/window-notes': {
      editions: [edition({ ...post, title: 'Window notes, draft two' }, 'draft', 2)],
      images: [],
      published: null,
    },
    'POST work/studio/journal/window-notes/draft': edition(post, 'draft', 3),
  });
  mount(<PostPage />, '/office/content/journal/window-notes', '/office/content/journal/:slug');
  const title = (await screen.findByLabelText('English title')) as HTMLInputElement;
  expect(title.value).toBe('Window notes, draft two');
  const header = screen.getByRole('banner');
  expect(within(header).getByText('Draft')).toBeTruthy();
  expect(screen.queryByLabelText('Image library')).toBeNull();
  expect(screen.getByLabelText('Image')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Choose from library' })).toBeTruthy();
  fireEvent.change(title, { target: { value: 'Window notes in March' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(await screen.findByText('Draft saved.')).toBeTruthy();
  const draft = calls.find((call) => call.method === 'POST')!;
  expect(draft.path).toBe('work/studio/journal/window-notes/draft');
  expect(draft.body).toMatchObject({
    version: 2,
    publishedVersion: 0,
    record: { slug: 'window-notes', title: 'Window notes in March' },
  });
  expect(screen.getByRole('button', { name: 'Publish' })).toBeTruthy();
  fireEvent.change(screen.getByLabelText('Publish at (New York time)'), {
    target: { value: '2099-03-01T09:00' },
  });
  expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Schedule' })).toBeTruthy();
});

it('shows a refused draft in the editor summary and beside its field', async () => {
  serve({
    'GET content/journal/window-notes': {
      id: post.slug,
      revision: 1,
      record: post,
      status: 'published',
      published: true,
    },
    'GET work/studio/journal/window-notes': {
      editions: [],
      images: [],
      published: { id: post.slug, revision: 1, record: post },
    },
    'POST work/studio/journal/window-notes/draft': () =>
      Response.json(
        { error: { message: 'Choose an existing image.', fields: { image: 'Image not found.' } } },
        { status: 422 },
      ),
  });
  mount(<PostPage />, '/office/content/journal/window-notes', '/office/content/journal/:slug');
  fireEvent.click(await screen.findByRole('button', { name: 'Save draft' }));
  const summary = await screen.findByText('Choose an existing image.');
  expect(summary.closest('[role="alert"]')?.textContent).toContain('Image: Image not found.');
  const image = screen.getByLabelText('Image');
  expect(image.getAttribute('aria-invalid')).toBe('true');
});

it('creates a new post as a draft and opens its editor', async () => {
  const calls = serve({
    'POST content/journal': () =>
      Response.json({ id: post.slug, revision: 0, record: post, status: 'draft' }, { status: 201 }),
    'GET content/journal/window-notes': {
      id: post.slug,
      revision: 0,
      record: post,
      status: 'draft',
      published: false,
    },
    'GET work/studio/journal/window-notes': {
      editions: [edition(post)],
      images: [],
      published: null,
    },
  });
  mount(<PostPage />, '/office/content/journal/new', '/office/content/journal/:slug');
  expect(screen.queryByRole('button', { name: 'Publish' })).toBeNull();
  const fill = (label: string, text: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value: text } });
  fill('Author', post.author);
  fill('Image', post.image);
  fill('English title', post.title);
  fill('English summary', post.summary);
  fill('English image alternative text', post.alt);
  fill('English body', post.body[0]);
  fill('Spanish title', post.spanish.title);
  fill('Spanish summary', post.spanish.summary);
  fill('Spanish image alternative text', post.spanish.alt);
  fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(await screen.findByText('Draft saved. Publish it when it is ready.')).toBeTruthy();
  expect(screen.getByLabelText('Address').textContent).toBe('/office/content/journal/window-notes');
  const created = calls.find((call) => call.method === 'POST')!;
  expect(created.path).toBe('content/journal');
  expect(created.body).toMatchObject({ record: { title: post.title, author: post.author } });
});

it('lists upcoming events first with seats and guest lists, and past events on request', async () => {
  const row = (record: OfficeEvent, extra: object) => ({
    id: record.slug,
    revision: 0,
    record,
    status: 'published',
    published: true,
    booked: 0,
    capacity: 24,
    ...extra,
  });
  serve({
    'GET content/events': {
      shops,
      rows: [
        row({ ...event, slug: 'old-tasting', title: 'Old tasting', date: '2001-02-01' }, {}),
        row(event, { booked: 8, capacity: 11 }),
        row(
          { ...event, slug: 'thanksgiving', title: 'Closed', date: '2099-03-14', shopId: null },
          { capacity: 0 },
        ),
        row(
          { ...event, slug: 'denim-fitting', title: 'Denim fitting', date: '2099-04-01' },
          { status: 'draft', published: false },
        ),
      ],
    },
  });
  mount(<EventsPage />, '/office/content/events', '/office/content/events');
  const table = await screen.findByRole('table', { name: 'Shop events' });
  const names = within(table)
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent);
  expect(names).toEqual(['Linen evening', 'Closed', 'Denim fitting']);
  expect(within(table).getByText('8 / 11')).toBeTruthy();
  expect(within(table).getAllByText('All shops')).toHaveLength(1);
  const guestLists = within(table).getAllByRole('link', { name: 'Guest list' });
  expect(guestLists.map((link) => link.getAttribute('href'))).toEqual([
    '/office/content/events/linen-evening/attendance',
  ]);
  expect(screen.queryByRole('combobox', { name: /shop/i })).toBeNull();
  expect(screen.getByRole('link', { name: 'New event' }).getAttribute('href')).toBe(
    '/office/content/events/new',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Past (1)' }));
  expect(await within(table).findByText('Old tasting')).toBeTruthy();
  expect(within(table).queryByText('Linen evening')).toBeNull();
});

it('moves an event opened by its number to its slug address', async () => {
  const detail = {
    id: '16',
    revision: 1,
    record: event,
    status: 'published',
    published: true,
    booked: 3,
    capacity: 24,
    shops,
  };
  const sheet = { editions: [], images: [], published: { id: '16', revision: 1, record: event } };
  serve({
    'GET content/events/16': detail,
    'GET content/events/linen-evening': detail,
    'GET work/studio/event/16': sheet,
  });
  mount(<EventPage />, '/office/content/events/16', '/office/content/events/:slug');
  expect(await screen.findByLabelText('English event title')).toBeTruthy();
  expect(screen.getByLabelText('Address').textContent).toBe('/office/content/events/linen-evening');
  const guestList = within(screen.getByRole('banner')).getByRole('link', { name: 'Guest list' });
  expect(guestList.getAttribute('href')).toBe('/office/content/events/linen-evening/attendance');
  const shop = screen.getByLabelText('Shop', { exact: true }) as HTMLSelectElement;
  expect([...shop.options].map((option) => option.text)).toEqual([
    'All shops',
    'Red Hook',
    'Greenpoint',
  ]);
});

it('starts a new event with the same shop choices and no guest list', async () => {
  serve({ 'GET content/events': { rows: [], shops } });
  mount(<EventPage />, '/office/content/events/new', '/office/content/events/:slug');
  const shop = (await screen.findByLabelText('Shop', { exact: true })) as HTMLSelectElement;
  expect([...shop.options].map((option) => option.text)).toEqual([
    'All shops',
    'Red Hook',
    'Greenpoint',
  ]);
  expect(shop.value).toBe('');
  expect(screen.queryByRole('link', { name: 'Guest list' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Save draft' })).toBeTruthy();
});

const book: Lookbook = {
  slug: 'linen',
  title: { en: 'Linen at the window', es: 'Lino en la ventana' },
  intro: { en: 'Two linen pieces.', es: 'Dos piezas de lino.' },
  panels: ['linen-coat', 'linen-skirt'].map((piece) => ({
    piece,
    image: '/images/products/' + piece + '.jpg',
    alt: { en: piece, es: piece },
    caption: { en: 'Light linen.', es: 'Lino ligero.' },
  })),
};

it('saves a lookbook from buttons, confirms panel removal and guards unsaved edits', async () => {
  const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
  const calls = serve({
    'GET work/lookbooks/linen': { editions: [edition(book, 'published')] },
    'GET work/lookbook-pieces': [
      { slug: 'linen-coat', name: 'Linen coat', image: '/images/products/linen-coat.jpg' },
      { slug: 'linen-skirt', name: 'Linen skirt', image: '/images/products/linen-skirt.jpg' },
    ],
    'POST work/lookbooks/linen': edition(book, 'draft', 2),
  });
  mount(<LookbookStudio />, '/office/content/lookbooks/linen', '/office/content/lookbooks/:slug');
  await screen.findByLabelText('Piece 2');
  expect(within(screen.getByRole('banner')).getByText('Published')).toBeTruthy();
  expect(screen.queryByLabelText('Publication action')).toBeNull();
  expect(screen.getAllByRole('button', { name: 'Choose from library' })).toHaveLength(2);
  fireEvent.click(screen.getAllByRole('button', { name: 'Remove panel' })[0]);
  const ask = screen.getByRole('group', { name: 'Confirm panel removal' });
  fireEvent.click(within(ask).getByRole('button', { name: 'Keep panel' }));
  expect(screen.queryByRole('group', { name: 'Confirm panel removal' })).toBeNull();
  fireEvent.change(screen.getByLabelText('English title'), {
    target: { value: 'Linen by the window' },
  });
  fireEvent.click(screen.getByRole('link', { name: 'Lookbooks' }));
  expect(confirm).toHaveBeenCalled();
  expect(screen.getByLabelText('Address').textContent).toBe('/office/content/lookbooks/linen');
  fireEvent.click(screen.getByRole('button', { name: 'Save draft' }));
  expect(await screen.findByText('Draft saved.')).toBeTruthy();
  expect(calls.find((call) => call.method === 'POST')?.body).toMatchObject({
    action: 'draft',
    version: 1,
    record: { title: { en: 'Linen by the window' } },
  });
  confirm.mockClear();
  fireEvent.click(screen.getByRole('link', { name: 'Lookbooks' }));
  expect(confirm).not.toHaveBeenCalled();
});

it('leads attendance back to its event and keeps Export in the bookings toolbar', async () => {
  serve({
    'GET work/events/june': {
      summary: {
        eventSlug: 'june',
        eventTitle: 'June at the bar',
        eventDate: '2099-06-18',
        eventTime: '7pm',
        shopId: 'red-hook',
        capacity: 25,
        confirmed: 12,
        waiting: 2,
        checkedIn: 0,
        remaining: 13,
        revision: 0,
      },
      total: 0,
      page: 1,
      pageSize: 25,
      entries: [],
    },
  });
  mount(
    <EventAttendance />,
    '/office/content/events/june/attendance',
    '/office/content/events/:slug/attendance',
  );
  const back = await screen.findByRole('link', { name: /June at the bar/ });
  expect(back.getAttribute('href')).toBe('/office/content/events/june');
  expect(screen.getByLabelText('Attendance').textContent).toContain('Confirmed12');
  const bookings = screen.getByRole('region', { name: 'Bookings' });
  expect(within(bookings).getByRole('link', { name: 'Export CSV' })).toBeTruthy();
});
