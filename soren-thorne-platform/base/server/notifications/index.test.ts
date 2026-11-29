import { expect, it } from 'vitest';
import type { Product } from '@st/shared/contracts/catalog';
import type { Reservation } from '@st/shared/types';
import products from '../db/seed/products.json';
import { backInStockFor, messagesFor } from './index.ts';

const product = products.find((piece) => piece.slug === 'brushed-alpaca-crewneck') as Product;
const createdAt = '2027-04-08T16:19:00.000Z';
const ready = '2027-04-08T18:19:00.000Z';
const reminder = '2027-04-10T15:00:00.000Z';
const expires = '2027-04-10T18:19:00.000Z';
const cancelled = '2027-04-08T16:22:00.000Z';

function reservation(locale: 'en' | 'es'): Reservation {
  const facts = { preparedAt: null, collectedAt: null, releasedAt: null, cancelledAt: null };
  return {
    ref: 'ST-ABCD',
    code: 'a1b2c3',
    name: 'Ana Rivera',
    phone: '+1 212 555 0135',
    locale,
    createdAt,
    when: 'Later this week',
    items: [
      { ...facts, id: 'first', slug: product.slug, size: 'M', storeId: 'red-hook', qty: 2 },
      {
        ...facts,
        id: 'second',
        slug: 'other-piece',
        size: 'S',
        storeId: 'red-hook',
        qty: 1,
        cancelledAt: cancelled,
      },
    ],
  };
}

it('uses the scheduled shop messages', () => {
  const messages = messagesFor(reservation('en'));
  expect(messages.map(({ name, sendAt }) => [name, sendAt.toISOString()])).toEqual([
    ['Confirmation', createdAt],
    ['Cancellation', cancelled],
    ['Ready to collect', ready],
    ['Reminder', reminder],
    ['Hold expired', expires],
  ]);
  const byName = new Map(messages.map((message) => [message.name, message]));
  expect(byName.get('Confirmation')).toMatchObject({
    kind: 'email',
    subject: 'Your reservation at Søren & Thorne (ST-ABCD)',
    body: [
      'Hi Ana,',
      'Thanks for reserving with us. Here’s what we’re putting aside for you:',
      '- Brushed Alpaca Crewneck, Oat, size M ×2 · $570\n- other-piece, size S',
      'Where: our shop at 317 Van Brunt Street, Red Hook, Brooklyn, NY 11231\nReady: today from 2:19pm. We’ll text you when it’s at the counter.\nWe hold your pieces for 48 hours, until Saturday April 10, 2:19pm.',
      'Nothing is charged online. You pay when you collect, by card, Apple Pay or cash. There’s a fitting room set aside for you, so you can try everything on first.',
      'Shop hours: Mon Closed, Tue–Sat 11am–7pm, Sun 12pm–6pm.\nCheck your reservation: https://sorenandthorne.com/reservations?ref=ST-ABCD&code=a1b2c3',
      'See you soon,\nSøren & Thorne',
    ].join('\n\n'),
  });
  expect(byName.get('Ready to collect')?.body).toBe(
    'Søren & Thorne: your pieces are ready at 317 Van Brunt St (ref ST-ABCD). We’re open until 7pm today, and we’ll hold them until Sat Apr 10, 2:19pm. Pay in the shop by card, Apple Pay or cash. Reply STOP to opt out.',
  );
  expect(byName.get('Reminder')?.body).toBe(
    'Søren & Thorne: a reminder that your pieces (ref ST-ABCD) are waiting at 317 Van Brunt St until 2:19pm today. Reply STOP to opt out.',
  );
  expect(byName.get('Cancellation')?.body).toContain(
    'we’ve recorded the cancellation for reservation ST-ABCD',
  );
  expect(byName.get('Hold expired')?.body).toContain('the hold for reservation ST-ABCD has ended');
  expect(backInStockFor(product, 'M', 'en', new Date(ready))).toMatchObject({
    kind: 'email',
    name: 'Back in stock',
    sendAt: new Date(ready),
    subject: 'Back in the shop: Brushed Alpaca Crewneck in M',
    body: expect.stringContaining('our Red Hook shop at 317 Van Brunt St'),
  });
});

it('renders all six customer messages in Spanish without changing the schedule', () => {
  const messages = messagesFor(reservation('es'));
  const byName = new Map(messages.map((message) => [message.name, message]));
  expect(messages.map(({ name, sendAt }) => [name, sendAt]).slice(0, 5)).toEqual(
    messagesFor(reservation('en')).map(({ name, sendAt }) => [name, sendAt]),
  );
  expect(byName.get('Confirmation')).toMatchObject({
    subject: 'Tu reserva en Søren & Thorne (ST-ABCD)',
    body: expect.stringMatching(
      /Hola, Ana:[\s\S]+talla M ×2[\s\S]+317 Van Brunt Street[\s\S]+efectivo[\s\S]+probador/,
    ),
  });
  expect(byName.get('Ready to collect')?.body).toContain(
    'tu reserva está lista en 317 Van Brunt St',
  );
  expect(byName.get('Reminder')?.body).toContain('te espera en 317 Van Brunt St');
  expect(byName.get('Cancellation')?.body).toContain('registramos la cancelación de tu reserva');
  expect(byName.get('Hold expired')?.body).toContain('terminó el plazo para recoger tu reserva');
  expect(backInStockFor(product, 'M', 'es', new Date(ready))).toMatchObject({
    kind: 'email',
    name: 'Back in stock',
    sendAt: new Date(ready),
    subject: expect.stringMatching(/^De vuelta en la tienda: .+, talla M$/),
    body: expect.stringContaining('nuestra tienda de Red Hook en 317 Van Brunt St'),
  });
});

it('uses actual closure marks for expiry and deduplicates a cancellation across lines', () => {
  const row = reservation('en');
  row.items[0] = { ...row.items[0], collectedAt: reminder };
  expect(messagesFor(row).map((message) => message.name)).not.toContain('Hold expired');
  row.items[0] = { ...row.items[0], collectedAt: null, cancelledAt: ready };
  const cancellations = messagesFor(row).filter((message) => message.name === 'Cancellation');
  expect(cancellations.map((message) => message.sendAt.toISOString())).toEqual([cancelled]);
});
