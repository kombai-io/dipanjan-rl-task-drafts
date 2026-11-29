// @vitest-environment jsdom
import { afterEach, it, expect, vi } from 'vitest';
import { act, fireEvent, screen, cleanup } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { renderWebPage } from '../../tests/page.tsx';
import i18n from '../../i18n/index.ts';
import { LookbookIndex, LookbookArticle } from './Lookbooks.tsx';
import source from '../../../../../server/db/seed/lookbooks.json';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('retries a failed lookbook index and offers the journal before publication', async () => {
  let finish: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValue(Response.json([])),
  );
  renderWebPage(<LookbookIndex />);
  expect(screen.getByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 500 })));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  expect((await screen.findByRole('link', { name: 'Journal' })).getAttribute('href')).toBe(
    '/journal',
  );
});
it('renders the published sequence in Spanish with catalog prices and product links', async () => {
  await i18n.changeLanguage('es');
  const book = source[0].record;
  vi.stubGlobal('fetch', async () =>
    Response.json({
      ...book,
      products: Object.fromEntries(book.panels.map((p) => [p.piece, { name: p.alt, price: 120 }])),
    }),
  );
  renderWebPage(
    <Routes>
      <Route path="/lookbooks/:slug" element={<LookbookArticle />} />
    </Routes>,
    '/lookbooks/' + book.slug,
  );
  expect(await screen.findByRole('heading', { name: book.title.es })).toBeTruthy();
  expect(screen.getAllByRole('img').map((i) => i.getAttribute('alt'))).toEqual(
    book.panels.map((p) => p.alt.es),
  );
  expect(
    screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('href')?.startsWith('/product/'))
      .map((a) => a.textContent),
  ).toEqual(
    book.panels.map(
      (p) =>
        p.alt.es +
        ' · ' +
        new Intl.NumberFormat('es-US', {
          style: 'currency',
          currency: 'USD',
          maximumFractionDigits: 0,
        }).format(120),
    ),
  );
});
it('lists each edition with its cover, date and introduction', async () => {
  const book = source[0].record;
  vi.stubGlobal('fetch', async () =>
    Response.json([
      {
        slug: book.slug,
        title: book.title,
        intro: book.intro,
        cover: book.panels[0],
        publishedAt: '2025-10-03T15:30:00.000Z',
      },
    ]),
  );
  renderWebPage(<LookbookIndex />);
  const heading = await screen.findByRole('heading', { name: book.title.en });
  const card = heading.closest('a')!;
  expect(card.getAttribute('href')).toBe('/lookbooks/' + book.slug);
  expect(card.querySelector('time')?.getAttribute('dateTime')).toBe('2025-10-03T15:30:00.000Z');
  expect(card.textContent).toContain(book.intro.en);
});
