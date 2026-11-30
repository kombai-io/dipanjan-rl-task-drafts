import shopsJson from '../../shop-system/seed/shops.json';
import type { Store } from './types.ts';

function labels(s: Store) {
  const open = s.hours.filter(([, h]) => h !== 'Closed').map(([d, h]) => `${d} ${h}`);
  const closed = s.hours.filter(([, h]) => h === 'Closed').map(([d]) => d);
  return {
    place: `${s.name}, ${s.city.split(',')[0]}`, // to identify a shop: Fort Greene, Brooklyn
    where: `${s.name} · ${s.shortAddress}`, // where to go, in a label: Fort Greene · 212 DeKalb Ave
    shopAt: `our ${s.name} shop at ${s.shortAddress}`, // where to go, in a sentence: our Fort Greene shop at 212 DeKalb Ave
    name: s.name, // the bare name, only where the full address follows straight after: Collect at Fort Greene
    address: `${s.street}, ${s.city}`, // the full address: 212 DeKalb Avenue, Brooklyn, NY 11205
    hours: [...open, ...(closed.length ? [`closed ${closed.join(', ')}`] : [])].join(', '), // Mon–Sat 10am–6pm, closed Sun
    pickup: s.pickupReady
      ? `Ready ${s.pickupReady.charAt(0).toLowerCase()}${s.pickupReady.slice(1)}`
      : '', // Ready within 2 hours. Reserve by 4pm for same-day pickup.
    ready: s.pickupRules.readyNextOpenDay
      ? 'Ready next day'
      : `Ready in ${s.pickupRules.readyAfterHours} hours`,
  };
}

export type ShopTextKey = keyof ReturnType<typeof labels>;
export function storeText(shop: Store): ReturnType<typeof labels>;
export function storeText(id: string, key: ShopTextKey): string;
export function storeText(shop: Store | string, key?: ShopTextKey) {
  if (typeof shop !== 'string') return labels(shop);
  const record = shopsJson.find((row) => row.id === shop);
  if (!record || !key) throw new Error('Unknown shop or label: ' + shop);
  return labels(record as unknown as Store)[key];
}
