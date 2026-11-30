// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { LegacyDataList, LegacyDateRow, LegacyPager, LegacyTabs } from './AccountList.tsx';

afterEach(cleanup);

it('announces the rows on the current page and raises page changes', async () => {
  const onPage = vi.fn(),
    onPageSize = vi.fn();
  render(
    <LegacyPager
      page={2}
      rowCount={20}
      pageSize={25}
      total={45}
      onPage={onPage}
      onPageSize={onPageSize}
      labels={{
        navigation: 'Results',
        pageSize: 'Per page',
        previous: 'Previous',
        next: 'Next',
        range: (first, last, total) => first + '–' + last + ' of ' + total,
      }}
    />,
  );
  const group = within(screen.getByRole('navigation', { name: 'Results' }));
  expect(group.getByRole('status').textContent).toBe('26–45 of 45');
  expect((group.getByRole('button', { name: 'Next' }) as HTMLButtonElement).disabled).toBe(true);
  const user = userEvent.setup();
  await user.click(group.getByRole('button', { name: 'Previous' }));
  await user.selectOptions(group.getByLabelText('Per page'), '50');
  expect(onPage).toHaveBeenCalledWith(1);
  expect(onPageSize).toHaveBeenCalledWith(50);
});

it('keeps actual links and dates in old account layouts', async () => {
  const navigate = vi.fn();
  render(
    <>
      <LegacyTabs
        label="Profile"
        onNavigate={navigate}
        links={[
          { key: 'privacy', href: '?tab=privacy', label: 'Privacy', current: true },
          {
            key: 'preferences',
            href: '?tab=preferences',
            label: 'Preferences',
            current: false,
            count: 4,
          },
        ]}
      />
      <LegacyDateRow
        entries={[{ key: 'date', label: 'Requested', dateTime: '2027-04-11', value: 'April 11' }]}
      />
      <LegacyDataList
        label="Receipt pieces"
        entries={[{ key: 'piece', main: 'Linen shirt', secondary: 'S', end: '$140' }]}
      />
    </>,
  );
  expect(screen.getByRole('link', { name: 'Privacy' }).getAttribute('aria-current')).toBe('page');
  await userEvent.setup().click(screen.getByRole('link', { name: 'Preferences 4' }));
  expect(navigate).toHaveBeenCalledWith('?tab=preferences');
  expect(screen.getByText('April 11').getAttribute('datetime')).toBe('2027-04-11');
  expect(
    within(screen.getByRole('list', { name: 'Receipt pieces' })).getByText('Linen shirt'),
  ).toBeDefined();
});
