import { shopTime, SHOP_ZONE } from '@st/shared/time';
import type { Database } from '../db/index.ts';
import { clock } from '../lib/clock.ts';
import type { ShopSystemClient } from '../shop-system/client.ts';
import { lastSearchBuild, rebuildSearchIndex } from './index.ts';

const dateInNewYork = new Intl.DateTimeFormat('en-CA', { timeZone: SHOP_ZONE, dateStyle: 'short' });

function nightlyCutoff(at: Date) {
  const day = dateInNewYork.format(at);
  // The shop system writes the export at 2am. Use 3am after the export and after a spring clock change.
  const today = shopTime(day + 'T03:00')!;
  if (today <= at) return today;
  const previous = new Date(day + 'T12:00:00Z');
  previous.setUTCDate(previous.getUTCDate() - 1);
  return shopTime(previous.toISOString().slice(0, 10) + 'T03:00')!;
}

export async function rebuildSearchWhenDue(
  db: Database,
  vendor: Pick<ShopSystemClient, 'stockExport' | 'shops'>,
  at = clock(),
) {
  const last = await lastSearchBuild(db);
  if (last && last >= nightlyCutoff(at)) return false;
  await rebuildSearchIndex(db, vendor, at);
  return true;
}
