// @vitest-environment jsdom
import { expect, it, vi, afterEach } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderWebPage } from '../../tests/page.tsx';
import i18n from '../../i18n/index.ts';
import { LetterArchivePage, LetterEdition } from './Letters.tsx';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('retains a search across a failed read and clears it to restore sent editions', async () => {
  let finish: (v: Response) => void = () => {};
  const empty = {
    page: 1,
    pages: 1,
    first: 0,
    last: 0,
    years: ['2025'],
    total: 0,
    unfiltered: 1,
    rows: [],
  };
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
      .mockResolvedValueOnce(Response.json(empty))
      .mockResolvedValue(
        Response.json({
          ...empty,
          total: 1,
          first: 1,
          last: 1,
          rows: [{ id: 'letter-one', subject: 'From the bar', sentAt: '2025-09-01T17:00:00Z' }],
        }),
      ),
  );
  renderWebPage(<LetterArchivePage />, '/newsletter/archive?q=wool');
  expect(screen.getByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 503 })));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  fireEvent.click(await screen.findByRole('button', { name: 'Clear letter filters' }));
  const heading = await screen.findByRole('heading', { name: 'From the bar' });
  expect(heading.closest('a')?.getAttribute('href')).toBe('/newsletter/archive/letter-one');
});
it('renders edition paragraphs in Spanish and recovers a missing edition', async () => {
  await i18n.changeLanguage('es');
  vi.stubGlobal('fetch', async (path: string) =>
    path.includes('/out?')
      ? Response.json({}, { status: 404 })
      : path.includes('/journal')
        ? Response.json([
            { slug: 'at-the-bar', title: 'At the bar', spanish: { title: 'En la barra' } },
          ])
        : Response.json({
            id: 'bar',
            subject: 'En la barra',
            body: 'Primera copa.\n\nSegunda copa.',
            sentAt: '2025-09-02T13:00:00Z',
            earlier: { id: 'linen', subject: 'Lino', sentAt: '2025-08-19T13:00:00Z' },
            later: null,
          }),
  );
  const route = (
    <Routes>
      <Route path="/newsletter/archive/:id" element={<LetterEdition />} />
    </Routes>
  );
  renderWebPage(route, '/newsletter/archive/bar');
  expect(await screen.findByText('Segunda copa.')).toBeTruthy();
  expect(document.querySelector('.public-body')?.getAttribute('lang')).toBe('es');
  expect(
    (await screen.findByRole('link', { name: /Lee «En la barra»/ })).getAttribute('href'),
  ).toBe('/journal/at-the-bar');
  const more = screen.getByRole('navigation', { name: 'Más cartas' });
  expect(more.querySelector('a')?.getAttribute('href')).toBe('/newsletter/archive/linen');
  expect(more.textContent).toContain('Carta anterior');
  expect(more.textContent).not.toContain('Carta siguiente');
  cleanup();
  renderWebPage(route, '/newsletter/archive/out');
  expect(await screen.findByRole('heading', { name: i18n.t('public:notFound') })).toBeTruthy();
});
