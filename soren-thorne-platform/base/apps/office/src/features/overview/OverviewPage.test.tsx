// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { OverviewPage } from './OverviewPage.tsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function mount(role: string) {
  const asked: string[] = [];
  vi.stubGlobal('fetch', async (input: string) => {
    const url = new URL(input, 'http://shop.local');
    const path = url.pathname.slice('/api/office/'.length);
    asked.push(path);
    const replies: Record<string, unknown> = {
      session: { role },
      'work/translations': { rows: [], total: url.searchParams.get('area') === 'catalog' ? 12 : 1 },
      'content/journal': [{ status: 'scheduled' }, { status: 'published' }],
      'work/lookbooks': [{ state: 'scheduled' }, { state: 'scheduled' }],
      'work/newsletter/campaigns': [
        { state: 'scheduled', sendAt: '2027-03-04T16:00:00.000Z' },
        { state: 'sent', sendAt: '2027-02-18T16:00:00.000Z' },
      ],
      'messages/log': { rows: [], total: 4 },
      'provider/suppressions': [{}, {}, {}],
      jobs: { rows: [], total: 0 },
    };
    return Response.json(replies[path] ?? {});
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/office?now=2027-02-11T14:00']}>
        <OverviewPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return asked;
}

it('counts the waiting work and links each figure to its page', async () => {
  mount('owner');
  const catalog = await screen.findByRole('link', { name: '12 catalog fields without Spanish' });
  expect(catalog.getAttribute('href')).toBe('/office/catalog/translations?status=Missing+Spanish');
  expect(
    (await screen.findByRole('link', { name: '1 editorial field without Spanish' })).getAttribute(
      'href',
    ),
  ).toBe('/office/content/translations?status=Missing+Spanish');
  expect(await screen.findByRole('link', { name: '1 journal post' })).toBeTruthy();
  expect(await screen.findByRole('link', { name: '2 lookbooks' })).toBeTruthy();
  expect(await screen.findByRole('link', { name: '1 newsletter' })).toBeTruthy();
  expect(screen.getByText(/Next letter: Thu 4 Mar/)).toBeTruthy();
  expect(
    (await screen.findByRole('link', { name: '4 messages failed or bounced' })).getAttribute(
      'href',
    ),
  ).toBe('/office/messages/log?status=failed');
  expect(await screen.findByRole('link', { name: '3 suppressed addresses' })).toBeTruthy();
  expect(await screen.findByRole('link', { name: '0 jobs waiting for replay' })).toBeTruthy();
});

it('leaves out System for a role that cannot open it', async () => {
  const asked = mount('marketing');
  await screen.findByRole('link', { name: '3 suppressed addresses' });
  expect(screen.queryByRole('heading', { name: 'System' })).toBeNull();
  expect(asked).not.toContain('jobs');
});
