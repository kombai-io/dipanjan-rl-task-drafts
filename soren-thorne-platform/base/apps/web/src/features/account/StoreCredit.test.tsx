// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../i18n/index.ts';
import { StoreCredit } from './StoreCredit.tsx';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  history.replaceState(null, '', '/');
  sessionStorage.clear();
  void i18n.changeLanguage('en');
});
function page() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <StoreCredit id="my-account" />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
const empty = { balanceCents: 0, rows: [], total: 0, unfilteredTotal: 0, page: 1, pageSize: 25 };
it('retries a failed credit read and links to purchases from the empty ledger', async () => {
  history.replaceState(null, '', '/account/credit?now=2026-11-20T12:00');
  let finish: (r: Response) => void = () => {};
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<Response>((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValueOnce(Response.json({}, { status: 503 }))
      .mockResolvedValue(Response.json(empty)),
  );
  page();
  expect(screen.getByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 503 })));
  const alert = await screen.findByRole('alert');
  fireEvent.click(alert.querySelector('button')!);
  await screen.findByRole('alert');
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  fireEvent.click((await screen.findByRole('alert')).querySelector('button')!);
  expect(await screen.findByText('There is no return credit on your account yet.')).toBeTruthy();
  expect(screen.getByRole('link').getAttribute('href')).toBe('/account/purchases');
  expect(screen.queryByRole('searchbox')).toBeNull();
});
it('shows the credit history in Spanish', async () => {
  await i18n.changeLanguage('es');
  vi.stubGlobal('fetch', async (path: string) =>
    Response.json(
      new URL(path, location.origin).searchParams.get('q')
        ? { ...empty, unfilteredTotal: 1, balanceCents: 4250 }
        : {
            ...empty,
            balanceCents: 4250,
            unfilteredTotal: 1,
            total: 1,
            rows: [
              {
                id: 'entry',
                kind: 'issued',
                receipt: 'ST-P8',
                ending: '1452',
                amountCents: 4250,
                shopId: 'greenpoint',
                at: '2027-02-16T19:13:00Z',
              },
            ],
          },
    ),
  );
  page();
  expect((await screen.findByRole('link', { name: 'Recibo ST-P8' })).getAttribute('href')).toBe(
    '/account/purchases/ST-P8',
  );
  expect(screen.getByText(/Greenpoint/)).toBeTruthy();
  expect(screen.getByText('$42.50')).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('$42.50');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: '3109' } });
  expect(await screen.findByText(i18n.t('account:noMatches'))).toBeTruthy();
  expect(screen.getByText(/Crédito disponible/)).toBeTruthy();
});
