// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { renderWebPage } from '../../tests/page.tsx';
import { Events } from './Visit.tsx';
import i18n from '../../i18n/index.ts';
const rows = [
  { title: 'Old evening', date: '2026-11-19', time: '5pm', shopId: 'red-hook', note: '' },
  { title: 'Today evening', date: '2026-11-20', time: '5pm', shopId: 'greenpoint', note: '' },
];
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  sessionStorage.clear();
  void i18n.changeLanguage('en');
});
it('preserves past event links when a recap is retried', async () => {
  sessionStorage.setItem('st-now', '2026-11-20T18:00');
  let attempt = 0;
  vi.stubGlobal('fetch', async (path: string) => {
    if (!path.includes('event-recaps')) return Response.json(rows);
    attempt++;
    return attempt === 1
      ? Response.json({}, { status: 503 })
      : Response.json({
          'old-evening': {
            photo: '/images/shops/red-hook.jpg',
            en: 'An evening at the bar.',
            es: 'Una tarde en la barra.',
          },
        });
  });
  await i18n.changeLanguage('es');
  renderWebPage(<Events />, '/events');
  expect(await screen.findByRole('heading', { name: 'Today evening' })).toBeTruthy();
  expect(screen.queryByRole('heading', { name: 'Old evening' })).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Eventos pasados' }));
  const alert = await screen.findByRole('alert');
  expect(screen.getByRole('heading', { name: 'Old evening' })).toBeTruthy();
  fireEvent.click(alert.querySelector('button')!);
  expect(await screen.findByText('Una tarde en la barra.')).toBeTruthy();
  expect(document.querySelector('figure img')?.getAttribute('src')).toBe(
    '/images/shops/red-hook.jpg',
  );
  expect(screen.queryByRole('heading', { name: 'Today evening' })).toBeNull();
});
it('defaults to the archive after the final date and can open an empty upcoming list', async () => {
  sessionStorage.setItem('st-now', '2026-11-21T10:00');
  vi.stubGlobal('fetch', async (path: string) =>
    Response.json(path.includes('event-recaps') ? {} : rows),
  );
  renderWebPage(<Events />);
  expect((await screen.findAllByRole('heading', { level: 2 })).map((h) => h.textContent)).toEqual([
    'Today evening',
    'Old evening',
  ]);
  fireEvent.click(screen.getByRole('button', { name: 'Upcoming' }));
  expect(screen.queryByRole('heading', { name: 'Today evening' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Upcoming' }).getAttribute('aria-pressed')).toBe(
    'true',
  );
});
