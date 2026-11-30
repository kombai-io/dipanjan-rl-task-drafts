// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import {
  finishReservationAttempt,
  pendingReservationAttempt,
  reservationAttempt,
} from './reservation-attempt.ts';

afterEach(() => {
  sessionStorage.clear();
});

it('retries a reservation with its original key and clock', async () => {
  const input = { name: 'Nora', items: [{ slug: 'reef-knit', size: 'S', qty: 1 }] };
  const first = await reservationAttempt(input, new Date(2027, 2, 10, 12, 32));
  const retried = await reservationAttempt(structuredClone(input), new Date(2027, 2, 10, 12, 37));
  expect(retried).toEqual(first);
  expect(first.clock).toBe('2027-03-10T12:32');
  const edited = await reservationAttempt(
    { ...input, items: [{ ...input.items[0], qty: 2 }] },
    new Date(2027, 2, 10, 12, 39),
  );
  expect(edited.key).not.toBe(first.key);
  finishReservationAttempt(edited.key);
  expect(pendingReservationAttempt()).toBe(false);
});
