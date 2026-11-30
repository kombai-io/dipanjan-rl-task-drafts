import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { blankRetail } from './retail.ts';
import { purchaseDetail, retailSeed } from '@st/shared/contracts/vendor-retail';
import { z } from 'zod';
import { stockMap, instant, reservationItem, locale } from '@st/shared/contracts/vendor';
import { purchaseRecord } from '@st/shared/contracts/account';
import type { Store } from '@st/shared/types';

const movement = z.object({
  at: instant,
  shop: z.string(),
  slug: z.string(),
  size: z.string(),
  qty: z.number().int(),
  type: z.enum(['sale', 'delivery', 'count', 'return', 'hold', 'release']),
  ref: z.string().optional(),
});
const hours = z.record(z.array(z.string()).length(2).nullable());
export const storeRecord = z
  .object({
    id: z.string(),
    name: z.string(),
    status: z.enum(['open', 'closed', 'opening']),
    street: z.string(),
    shortAddress: z.string(),
    city: z.string(),
    phone: z.string().nullable(),
    openHours: hours,
    hours: z.array(z.array(z.string())),
    pickupRules: z.object({
      readyNextOpenDay: z.boolean().optional(),
      readyAfterHours: z.number().optional(),
      sameDayCutoff: z.string().optional(),
    }),
    closures: z.array(z.object({ date: z.string(), note: z.string() })),
    scheduled: z.array(
      z.object({ from: z.string(), changes: z.record(z.unknown()), note: z.string() }),
    ),
  })
  .passthrough();
const snapshot = z.object({ exportedAt: instant, stock: stockMap });

export function readSeed(
  directory = new URL(
    'seed/',
    pathToFileURL(createRequire(import.meta.url).resolve('@st/shop-system/package.json')),
  ),
) {
  const read = (name: string) => readFileSync(new URL(name, directory), 'utf8');
  const shops = storeRecord.array().parse(JSON.parse(read('shops.json'))) as Store[];
  const exported = snapshot.parse(JSON.parse(read('stock-export.json')));
  const autumnStock = stockMap.parse(JSON.parse(read('stock-2026-11.json')));
  for (const slug of Object.keys(autumnStock)) {
    if (Object.hasOwn(exported.stock, slug)) throw new Error('Duplicate inventory: ' + slug);
  }
  Object.assign(exported.stock, autumnStock);
  const movements = read('movements.jsonl')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((row, index) => {
      try {
        return movement.parse(JSON.parse(row));
      } catch (cause) {
        throw new Error('Invalid movement on line ' + (index + 1), { cause });
      }
    });
  movements.push(...movement.array().parse(JSON.parse(read('movements-2026-q4.json'))));
  movements.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const line = reservationItem.extend({
    id: z.string(),
    preparedAt: instant.nullable(),
    releasedAt: instant.nullable(),
    collectedAt: instant.nullable(),
    cancelledAt: instant.nullable(),
  });
  const reservation = z.object({
    ref: z.string(),
    code: z.string(),
    createdAt: instant,
    name: z.string(),
    phone: z.string(),
    email: z.string().email().optional(),
    locale,
    when: z.string(),
    items: line.array(),
  });
  const reservations = reservation.array().parse(JSON.parse(read('reservations.json')));
  reservations.push(...reservation.array().parse(JSON.parse(read('reservations-2026-q4.json'))));
  const alerts = z
    .array(
      z.object({
        id: z.string(),
        at: instant,
        slug: z.string(),
        size: z.string(),
        email: z.string().email(),
        shops: z.array(z.string()).nullable(),
        locale: locale.optional(),
      }),
    )
    .parse(JSON.parse(read('alerts.json')));
  const purchases = purchaseRecord.array().parse(JSON.parse(read('purchases.json')));
  const optional = (name: string) =>
    existsSync(new URL(name, directory)) ? JSON.parse(read(name)) : undefined;
  const retail = retailSeed.parse(optional('retail.json') ?? blankRetail());
  const details = purchaseDetail.array().parse(optional('receipts-2026-q4.json') ?? []);
  movements.push(...movement.array().parse(optional('movements-history.json') ?? []));
  movements.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return {
    shops,
    exported,
    movements,
    reservations,
    alerts,
    purchases: [...purchases, ...details],
    retail,
    details,
  };
}
export type VendorSeed = ReturnType<typeof readSeed>;
