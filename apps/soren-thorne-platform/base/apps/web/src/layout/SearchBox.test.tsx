// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderWebPage } from '../tests/page.tsx';
import i18n from '../i18n/index.ts';
import { SearchBox } from './SearchBox.tsx';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('recovers an editorial search without losing input and exposes the localized event group', async () => {
  await i18n.changeLanguage('es');
  let finish: (r: Response) => void = () => {};
  const fetch = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValue(
      Response.json({
        products: [],
        brands: [],
        help: [],
        journal: [],
        events: [{ slug: 'a-glass', title: 'Una copa' }],
      }),
    );
  vi.stubGlobal('fetch', fetch);
  renderWebPage(<SearchBox shop="red-hook" />);
  const box = screen.getByRole('combobox');
  fireEvent.change(box, { target: { value: 'copsa' } });
  expect(await screen.findByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 503 })));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  const option = await screen.findByRole('option', { name: 'Una copa' });
  expect(option.getAttribute('href')).toBe('/events/a-glass');
  expect(screen.getByRole('group', { name: 'Eventos' }).contains(option)).toBe(true);
  expect((box as HTMLInputElement).value).toBe('copsa');
  fireEvent.keyDown(box, { key: 'Escape' });
  expect(screen.queryByRole('listbox')).toBeNull();
});
it('offers new arrivals when every group is empty', async () => {
  vi.stubGlobal('fetch', async () =>
    Response.json({ products: [], brands: [], journal: [], help: [], events: [] }),
  );
  renderWebPage(<SearchBox shop="greenpoint" />);
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'xyzzy' } });
  expect((await screen.findByRole('link')).getAttribute('href')).toBe('/new');
});
it('keeps the last suggestions in place while the next query loads', async () => {
  const groups = (title: string) =>
    Response.json({
      products: [],
      brands: [{ slug: title.toLowerCase(), title }],
      journal: [],
      help: [],
      events: [],
    });
  let finish: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(groups('Fjeld'))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      ),
  );
  renderWebPage(<SearchBox shop="red-hook" />);
  const box = screen.getByRole('combobox');
  fireEvent.change(box, { target: { value: 'fj' } });
  expect(await screen.findByRole('option', { name: 'Fjeld' })).toBeTruthy();
  fireEvent.change(box, { target: { value: 'fjo' } });
  await new Promise((resolve) => setTimeout(resolve, 250));
  expect(screen.getByRole('option', { name: 'Fjeld' })).toBeTruthy();
  expect(screen.queryByRole('status')).toBeNull();
  await act(async () => finish(groups('Fjord')));
  expect(await screen.findByRole('option', { name: 'Fjord' })).toBeTruthy();
});
it('shows the no-results line only for the query that has no results', async () => {
  const none = Response.json({ products: [], brands: [], journal: [], help: [], events: [] });
  let finish: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(none)
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      ),
  );
  renderWebPage(<SearchBox shop="red-hook" />);
  const box = screen.getByRole('combobox');
  fireEvent.change(box, { target: { value: 'xyz' } });
  expect(await screen.findByText(/No matches/)).toBeTruthy();
  fireEvent.change(box, { target: { value: 'xyzz' } });
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(screen.queryByText(/No matches/)).toBeNull();
  await act(async () =>
    finish(
      Response.json({
        products: [],
        brands: [{ slug: 'xyzz', title: 'Xyzz' }],
        journal: [],
        help: [],
        events: [],
      }),
    ),
  );
  expect(await screen.findByRole('option', { name: 'Xyzz' })).toBeTruthy();
});
