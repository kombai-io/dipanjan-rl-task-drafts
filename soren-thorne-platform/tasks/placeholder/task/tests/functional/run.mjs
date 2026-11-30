#!/usr/bin/env node
// PLACEHOLDER functional layer: one trivial example per side of the hook, to show where step 11's
// checks go and what they get. Not the task's checks.
//
//   node run.mjs --kit <kit.json> --clock <letter> --out <file.json>
//
// The harness runs it once per clock against that clock's live stack (lib/atscale/functional.mjs),
// with ST_STACK (the origins), ST_CLOCK_NOW, ST_CLOCK_TZ and the shop system's header and key in the
// environment. It writes { checks: [{ id, pass, detail }] }.
import fs from 'node:fs';

const args = {};
for (let i = 2; i < process.argv.length; i += 2) args[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const stack = JSON.parse(process.env.ST_STACK ?? '{}');
const now = process.env.ST_CLOCK_NOW;
const timeZone = process.env.ST_CLOCK_TZ || 'America/New_York';

/** The instant a New York wall-clock time stands for. */
function instantOf(local, zone) {
  const [date, time = '00:00'] = local.split('T');
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  const format = new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' });
  const offsetAt = (ms) => {
    const p = Object.fromEntries(format.formatToParts(new Date(ms)).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - ms;
  };
  let ms = wall - offsetAt(wall);
  ms = wall - offsetAt(ms);
  return new Date(ms).toISOString();
}

const checks = [];

// 1. API state: the server's own clock, with no clock in the request, is the capture clock.
try {
  const body = await (await fetch(`${stack.api}/api/clock`)).json();
  const expected = instantOf(now, timeZone);
  checks.push({ id: 'example-server-clock', pass: body.now === expected, detail: `server says ${body.now}; clock ${args.clock} is ${expected}` });
} catch (error) {
  checks.push({ id: 'example-server-clock', pass: false, detail: String(error.message) });
}

// 2. Shop-system state: read straight from the sandbox, as the real checks will.
try {
  const url = new URL('/reservations', stack.sandbox);
  url.searchParams.set('status', 'open');
  url.searchParams.set('asOf', instantOf(now, timeZone));
  const response = await fetch(url, { headers: { [process.env.SHOP_SYSTEM_API_HEADER]: process.env.SHOP_SYSTEM_API_KEY } });
  const body = await response.json();
  const rows = Array.isArray(body) ? body : body.data ?? body.items ?? body.reservations ?? [];
  checks.push({ id: 'example-shop-system-read', pass: response.status === 200 && Array.isArray(rows), detail: `HTTP ${response.status}; ${rows.length} open reservations on the first page` });
} catch (error) {
  checks.push({ id: 'example-shop-system-read', pass: false, detail: String(error.message) });
}

fs.writeFileSync(args.out, `${JSON.stringify({ checks }, null, 2)}\n`);
