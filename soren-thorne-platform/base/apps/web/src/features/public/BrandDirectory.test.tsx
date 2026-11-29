// @vitest-environment jsdom
import { afterEach, it, expect, vi } from 'vitest';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { renderWebPage } from '../../tests/page.tsx';
import i18n from '../../i18n/index.ts';
import { BrandDirectory } from './BrandDirectory.tsx';
const sheet = {
  page: 1,
  pageSize: 25,
  total: 1,
  unfilteredTotal: 1,
  countries: ['SE', 'DK'],
  categories: ['Denim'],
  rows: [
    {
      name: 'Halden',
      city: 'Gothenburg',
      country: 'SE',
      categories: ['Denim'],
      id: 'halden',
      online: true,
      note: 'Unwashed denim.',
      spanishNote: 'Vaqueros sin lavar.',
    },
  ],
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('loads and retries the directory, and distinguishes an empty roster', async () => {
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
      .mockResolvedValue(Response.json({ ...sheet, total: 0, unfilteredTotal: 0, rows: [] })),
  );
  renderWebPage(<BrandDirectory />, '/brands');
  expect(screen.getByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 502 })));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  expect(await screen.findByText('There are no labels in the directory yet.')).toBeTruthy();
});
it('keeps both filters and serves the Spanish studio copy with its brand link', async () => {
  await i18n.changeLanguage('es');
  const fetcher = vi.fn(async (path: string) => {
    const url = new URL(path, location.origin);
    expect(url.pathname).toBe('/api/web/brands');
    expect(url.searchParams.has('asOf')).toBe(true);
    return Response.json(
      url.searchParams.get('country') === 'DK' ? { ...sheet, total: 0, rows: [] } : sheet,
    );
  });
  vi.stubGlobal('fetch', fetcher);
  renderWebPage(<BrandDirectory />, '/brands?category=Denim');
  expect(await screen.findByText('Vaqueros sin lavar.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Halden' }).getAttribute('href')).toBe('/brands/halden');
  fireEvent.change(screen.getByLabelText('País'), { target: { value: 'DK' } });
  expect(await screen.findByText('Ninguna marca coincide con estos filtros.')).toBeTruthy();
  expect(fetcher.mock.calls.at(-1)?.[0]).toContain('category=Denim');
  fireEvent.click(screen.getByRole('button', { name: i18n.t('public:clearEditorialFilters') }));
  expect(await screen.findByText('Vaqueros sin lavar.')).toBeTruthy();
});
