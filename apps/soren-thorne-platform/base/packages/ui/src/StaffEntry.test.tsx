// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StaffEntry, signInRefusal } from './StaffEntry.tsx';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function signedOut(login: Response) {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: string | URL | Request) => {
      const url = new URL(String(input), 'http://localhost');
      if (url.pathname === '/api/office/session')
        return new Response(null, { status: 401, headers: { 'x-st-dev-login': 'true' } });
      return login;
    }),
  );
  render(
    <QueryClientProvider client={new QueryClient()}>
      <StaffEntry area="office">{() => <h1>Office</h1>}</StaffEntry>
    </QueryClientProvider>,
  );
}

async function signInAs(email: string) {
  const field = await screen.findByRole('textbox', { name: 'Work email' });
  fireEvent.change(field, { target: { value: email } });
  fireEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  return field;
}

it('names the missing app for company addresses only', () => {
  expect(signInRefusal('maya@sorenandthorne.com', 'back office')).toBe(
    'This address doesn’t have back office access.',
  );
  expect(signInRefusal(' Sofie@SorenAndThorne.com ', 'Shop Desk')).toBe(
    'This address doesn’t have Shop Desk access.',
  );
  expect(signInRefusal('someone@example.net', 'back office')).toBe(
    'This address cannot sign in here.',
  );
});

it('explains under the field when a staff address has no back office access', async () => {
  signedOut(Response.json({ error: { code: 'ACCESS_DENIED' } }, { status: 403 }));
  const field = await signInAs('maya@sorenandthorne.com');
  expect(await screen.findByText('This address doesn’t have back office access.')).toBeTruthy();
  expect(field.getAttribute('aria-invalid')).toBe('true');
  fireEvent.change(field, { target: { value: 'maya@sorenandthorne.co' } });
  expect(screen.queryByText('This address doesn’t have back office access.')).toBeNull();
});

it('gives other addresses the general refusal', async () => {
  signedOut(Response.json({ error: { code: 'ACCESS_DENIED' } }, { status: 403 }));
  await signInAs('someone@example.net');
  expect(await screen.findByText('This address cannot sign in here.')).toBeTruthy();
});
