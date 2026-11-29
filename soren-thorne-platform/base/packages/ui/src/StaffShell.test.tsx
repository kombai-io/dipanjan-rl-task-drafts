// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { NavGroup, NavIcon, StaffShell } from './StaffShell.tsx';
afterEach(cleanup);
it('frames the page with the app name, the person and the sidebar', () => {
  render(
    <StaffShell
      title="Back office"
      account={<button type="button">Sign out</button>}
      nav={
        <nav aria-label="Back office">
          <NavGroup label="Team">
            <a href="/office/staff">
              <NavIcon name="staff" />
              Staff
            </a>
          </NavGroup>
        </nav>
      }
    >
      <h1>Staff</h1>
    </StaffShell>,
  );
  expect(screen.getByText('Back office', { selector: 'span' })).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Staff' })).toBeTruthy();
  expect(screen.getByText('Team')).toBeTruthy();
  expect(screen.getByRole('main').textContent).toBe('Staff');
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
});
it('leaves out the sidebar and the account when signed out', () => {
  const { container } = render(
    <StaffShell title="Shop Desk">
      <h1>Sign in</h1>
    </StaffShell>,
  );
  expect(container.querySelector('.shell')!.getAttribute('data-sidebar')).toBe('false');
  expect(container.querySelector('.shell-side')).toBeNull();
  expect(container.querySelector('.shell-account')).toBeNull();
});
it('hides link icons from assistive technology', () => {
  const { container } = render(<NavIcon name="today" />);
  expect(container.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
});
