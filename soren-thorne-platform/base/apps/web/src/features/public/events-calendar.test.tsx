// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import i18n from '../../i18n/index.ts';
import { Events } from './Visit.tsx';
function mount(month: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/events?view=calendar&month=' + month]}>
        <Events />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  void i18n.changeLanguage('en');
});
it('moves across a leap day and opens each booking in Spanish', async () => {
  await i18n.changeLanguage('es');
  vi.stubGlobal('fetch', async () =>
    Response.json([
      {
        title: 'Linen evening',
        spanish: { title: 'Tarde de lino' },
        shopId: 'red-hook',
        date: '2028-02-29',
        time: '5pm',
        note: '',
      },
    ]),
  );
  mount('2028-02');
  fireEvent.click(await screen.findByRole('button', { name: /29 de febrero/ }));
  const link = screen.getByRole('link', { name: 'Tarde de lino' });
  expect(link.getAttribute('href')).toContain('/events/');
  expect(
    screen.getByRole('link', { name: 'Reservar plaza para Tarde de lino' }).getAttribute('href'),
  ).toBe(link.getAttribute('href') + '#event-rsvp-title');
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
  expect(document.activeElement?.getAttribute('data-day')).toBe('2028-03-01');
  fireEvent.keyDown(document.activeElement!, { key: 'PageUp' });
  expect(document.activeElement?.getAttribute('data-day')).toBe('2028-02-01');
  expect(document.querySelectorAll('[role=grid] button[tabindex="0"]')).toHaveLength(1);
});
it('shows the loading layout and retries an unavailable programme to an empty month', async () => {
  let finish: (result: Response) => void = () => {};
  const fetch = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValue(Response.json([]));
  vi.stubGlobal('fetch', fetch);
  mount('2027-04');
  expect(screen.getByRole('status')).toBeTruthy();
  await act(async () => finish(Response.json({}, { status: 503 })));
  const alert = await screen.findByRole('alert');
  fireEvent.click(alert.querySelector('button')!);
  expect(await screen.findByText('The programme is quiet this month.')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Browse the next programme month' }));
  expect(screen.getByRole('grid', { name: 'May 2027' })).toBeTruthy();
});
