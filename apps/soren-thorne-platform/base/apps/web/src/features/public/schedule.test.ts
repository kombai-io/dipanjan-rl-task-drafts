import { expect, it } from 'vitest';
import spanish from '../../i18n/es/public.json';
import { translateSchedule } from './schedule.ts';

it('translates every word of a weekly schedule into Spanish', () => {
  const words: Record<string, string> = spanish.hoursWords;
  expect(translateSchedule('Tue–Sat 11am–7pm, Sun 12pm–6pm, closed Mon', (key) => words[key])).toBe(
    'mar.–sáb. 11 a. m. – 7 p. m., dom. 12 p. m. – 6 p. m., cerrado lun.',
  );
});
