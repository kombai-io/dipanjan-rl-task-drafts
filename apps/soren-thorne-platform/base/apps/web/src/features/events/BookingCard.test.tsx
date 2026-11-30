// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, screen } from '@testing-library/react';
import type { RsvpEntry } from '@st/shared/contracts/office-work';
import { renderWebPage } from '../../tests/page.tsx';
import i18n from '../../i18n/index.ts';
import { BookingCard } from './Booking.tsx';

const entry: RsvpEntry = {
  id: 'rsvp-1',
  eventSlug: 'mending-circle',
  eventTitle: 'Mending circle',
  eventDate: '2026-11-19',
  eventTime: '6pm',
  shopId: 'greenpoint',
  name: 'Iris Ellis',
  email: 'iris@example.net',
  guests: 2,
  locale: 'en',
  status: 'confirmed',
  createdAt: '2026-11-02T15:00:00.000Z',
  checkedAt: null,
};
afterEach(() => {
  cleanup();
  void i18n.changeLanguage('en');
  sessionStorage.clear();
});

it('offers the calendar before the event and reads as past afterwards', async () => {
  history.replaceState(null, '', '/account/events?now=2026-11-10T12:00');
  renderWebPage(<BookingCard entry={entry} />);
  expect(screen.getByText(/Confirmed · 2 people/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Add to calendar' })).toBeTruthy();
  cleanup();
  history.replaceState(null, '', '/account/events?now=2026-11-21T12:00');
  renderWebPage(<BookingCard entry={entry} />);
  expect(screen.getByText(/Past · 2 people/)).toBeTruthy();
  expect(screen.queryByRole('link', { name: 'Add to calendar' })).toBeNull();
  cleanup();
  await i18n.changeLanguage('es');
  renderWebPage(<BookingCard entry={{ ...entry, checkedAt: '2026-11-19T23:05:00.000Z' }} />);
  expect(screen.getByText(/Registrada · 2 personas/)).toBeTruthy();
});
