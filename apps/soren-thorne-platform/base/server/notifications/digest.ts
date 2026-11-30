import type { Message } from '@st/shared/contracts/messages';
import type { Product } from '@st/shared/contracts/catalog';
import type { Movement, Stock } from '@st/shared/types';
import { shopTime } from '@st/shared/time';
import { HOME_SHOP, homeShop } from './shop.ts';
import { messagePiece } from './merchandise.ts';
import { shopHours } from './index.ts';
export type DigestPiece = { piece: Product; sizes: string[] };
type DigestCustomer = {
  name: string;
  locale: 'en' | 'es';
  enabled: boolean;
  pieces: DigestPiece[];
};
export function digestWindow(weekOf: string) {
  const day = new Date(weekOf + 'T12:00:00Z');
  if (!Number.isFinite(+day) || day.getUTCDay() !== 4 || day.toISOString().slice(0, 10) !== weekOf)
    throw new RangeError('Choose a Thursday for the weekly digest.');
  day.setUTCDate(day.getUTCDate() - 7);
  return {
    start: shopTime(day.toISOString().slice(0, 10) + 'T09:00')!,
    end: shopTime(weekOf + 'T09:00')!,
  };
}
export function returnedSizes(
  slug: string,
  sizes: string[],
  start: Stock,
  end: Stock,
  changes: Movement[],
  from: Date,
  until: Date,
) {
  return sizes.filter((size) => {
    if ((end[slug]?.[HOME_SHOP]?.[size] ?? 0) <= 0) return false;
    const deltas = new Map<number, number>();
    for (const m of changes) {
      const stamp = Date.parse(m.at);
      if (
        m.shop === HOME_SHOP &&
        m.slug === slug &&
        m.size === size &&
        stamp > +from &&
        stamp <= +until
      )
        deltas.set(stamp, (deltas.get(stamp) ?? 0) + m.qty);
    }
    let count = start[slug]?.[HOME_SHOP]?.[size] ?? 0;
    let returned = false;
    for (const [, delta] of [...deltas].sort(([a], [b]) => a - b)) {
      if (count <= 0 && count + delta > 0) returned = true;
      count += delta;
    }
    return returned;
  });
}
export function messagesForDigest(customer: DigestCustomer, weekOf: string): Message[] {
  if (!customer.enabled || !customer.pieces.length) return [];
  const es = customer.locale === 'es',
    first = customer.name.split(' ')[0];
  const lines = customer.pieces.map(({ piece, sizes }) => {
    const copy = messagePiece(piece, customer.locale);
    return (
      copy.name + ' · ' + sizes.join(', ') + '\nhttps://sorenandthorne.com/product/' + piece.slug
    );
  });
  const body = [
    es ? 'Hola, ' + first + ':' : 'Hi ' + first + ',',
    es
      ? 'De tu lista, estas prendas han vuelto esta semana:'
      : 'A few things on your wishlist have come back this week.',
    ...lines,
    homeShop.street + ', ' + homeShop.name + ', ' + homeShop.city,
    shopHours[customer.locale],
    es
      ? 'Tus preferencias: https://sorenandthorne.com/account/notifications'
      : 'Your preferences: https://sorenandthorne.com/account/notifications',
  ].join('\n\n');
  return [
    {
      kind: 'email',
      name: 'Wishlist digest',
      sendAt: digestWindow(weekOf).end,
      subject: es ? 'De vuelta en Red Hook esta semana' : 'Back at Red Hook this week',
      body,
    },
  ];
}
