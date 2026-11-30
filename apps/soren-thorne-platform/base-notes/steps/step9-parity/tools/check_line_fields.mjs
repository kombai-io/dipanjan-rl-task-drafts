// Step 9, extra check (not part of the gate): seed_constraints.md §2's new line fields on the seven
// carried reservations, read from V3's seed.
//   preparedAt  = the line's ready time from pickupWindow(shop, createdAt)  (V3's packages/shared/pickup.ts)
//   releasedAt  = the `at` of the carried release movement for that line, else null
//   cancelledAt = null
// Usage: TZ=America/New_York node --experimental-strip-types check_line_fields.mjs <V3 checkout> [out.json]
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

if (process.env.TZ !== 'America/New_York') throw new Error('Run with TZ=America/New_York');
const v3 = path.resolve(process.argv[2] ?? '');
const seed = (p) => path.join(v3, 'shop-system/seed', p);
const { pickupWindow } = await import(pathToFileURL(path.join(v3, 'packages/shared/pickup.ts')));
const shops = Object.fromEntries(JSON.parse(fs.readFileSync(seed('shops.json'), 'utf8')).map((s) => [s.id, s]));
const reservations = JSON.parse(fs.readFileSync(seed('reservations.json'), 'utf8'));
const movements = [
  ...fs.readFileSync(seed('movements.jsonl'), 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l)),
  ...JSON.parse(fs.readFileSync(seed('movements-2026-q4.json'), 'utf8')),
  ...(fs.existsSync(seed('movements-history.json')) ? JSON.parse(fs.readFileSync(seed('movements-history.json'), 'utf8')) : []),
];
const t = (s) => (s == null ? null : Date.parse(s));
const rows = [];
for (const r of reservations) for (const i of r.items) {
  const ready = pickupWindow(shops[i.storeId], new Date(r.createdAt)).ready.getTime();
  const releases = movements.filter((m) => m.type === 'release' && m.ref === r.ref && m.slug === i.slug && m.size === i.size && m.shop === i.storeId);
  const wantRelease = releases.length ? t(releases[0].at) : null;
  rows.push({
    line: i.id, shop: i.storeId,
    preparedAt: i.preparedAt, readyFromPickupWindow: new Date(ready).toISOString(), preparedOk: t(i.preparedAt) === ready,
    releasedAt: i.releasedAt, releaseMovements: releases.map((m) => m.at), releasedOk: t(i.releasedAt) === wantRelease && releases.length <= 1,
    cancelledAt: i.cancelledAt, cancelledOk: i.cancelledAt === null,
  });
}
const failed = rows.filter((x) => !(x.preparedOk && x.releasedOk && x.cancelledOk));
const out = { reservations: reservations.length, lines: rows.length, failed: failed.length, rows };
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(out, null, 2) + '\n');
console.log(`line fields: ${reservations.length} reservations, ${rows.length} lines, ${failed.length} failed`);
for (const f of failed) console.log('  FAILED', JSON.stringify(f));
process.exit(failed.length ? 1 : 0);
