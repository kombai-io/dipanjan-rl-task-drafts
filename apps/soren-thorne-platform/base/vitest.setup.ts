import { afterEach, beforeEach, vi } from 'vitest';

// Testing Library's findBy* and waitFor wait 1s by default; give them 5s.
if (typeof document !== 'undefined') {
  const { configure } = await import('@testing-library/react');
  configure({ asyncUtilTimeout: 5000 });
}

// Query keys carry the clock to the minute. Start each browser test at the top of the current
// minute, with the clock still moving, so a key can't roll over while the test runs. Tests that
// set their own time (?now=, st-now or fake timers) keep it.
let heldClock = false;
beforeEach(() => {
  if (typeof document === 'undefined' || vi.isFakeTimers()) return;
  const start = new Date();
  start.setSeconds(0, 0);
  vi.useFakeTimers({ toFake: ['Date'], shouldAdvanceTime: true, now: start });
  heldClock = true;
});
afterEach(() => {
  if (heldClock) vi.useRealTimers();
  heldClock = false;
});
