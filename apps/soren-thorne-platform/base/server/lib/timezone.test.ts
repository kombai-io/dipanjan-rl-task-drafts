import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';
import { expect, it } from 'vitest';

it('launches the shop calendar consistently from both host time zones', () => {
  const cwd = dirname(createRequire(import.meta.url).resolve('@st/server/package.json'));
  const program = [
    "import {clock} from './lib/clock.ts';",
    "import {pickupWindow} from '@st/shared/pickup';",
    "import {readFileSync} from 'node:fs'; const shops=JSON.parse(readFileSync('../shop-system/seed/shops.json','utf8'));",
    "console.log(JSON.stringify(['2025-08-05T16:55','2025-01-09T17:10'].map(s => pickupWindow(shops[0],clock(s)).ready.toISOString())));",
  ].join(' ');
  const run = (tz: string) =>
    execFileSync(
      'npm',
      ['run', '--silent', 'shop:node', '--', '--input-type=module', '-e', program],
      { cwd, env: { ...process.env, TZ: tz }, encoding: 'utf8' },
    ).trim();
  const expected = '["2025-08-05T22:55:00.000Z","2025-01-10T18:00:00.000Z"]';
  expect(run('UTC')).toBe(expected);
  expect(run('America/New_York')).toBe(expected);
});
