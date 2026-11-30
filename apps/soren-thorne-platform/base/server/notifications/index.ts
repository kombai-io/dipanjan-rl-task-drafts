/* The message job calls messagesFor with the reservation and sends each message at sendAt. The office preview uses the same function to show the copies by reservation. */

import type { Product } from '@st/shared/contracts/catalog';
import type { Message } from '@st/shared/contracts/messages';
import { pickupWindow, type PickupWindow } from '@st/shared/pickup';
import type { Reservation, ReservationItem } from '@st/shared/types';
import products from '../db/seed/products.json';
import autumnProducts from '../db/seed/autumn-products.json';
import { emailCopy } from './email.tsx';
import { messagePiece } from './merchandise.ts';
import { homeShop } from './shop.ts';
import { templates } from './registry.ts';
import type { HemTicket } from '@st/shared/contracts/hems';

const site = 'https://sorenandthorne.com';
type Locale = Reservation['locale'];
const catalog = new Map(
  [...products, ...autumnProducts].map((piece) => [piece.slug, piece as Product]),
);

export function when(date: Date, long = false) {
  const day = date.toLocaleDateString(
    'en-US',
    long
      ? { weekday: 'long', day: 'numeric', month: 'long' }
      : { weekday: 'short', day: 'numeric', month: 'short' },
  );
  return `${day.replace(/^(\w+),? /, '$1 ')}, ${timeOnly(date)}`;
}

function timeOnly(date: Date) {
  const minutes = date.getMinutes();
  return `${date.getHours() % 12 || 12}${minutes ? ':' + String(minutes).padStart(2, '0') : ''}${date.getHours() < 12 ? 'am' : 'pm'}`;
}

function timeEs(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
}

function whenEs(date: Date, long = false) {
  const day = date.toLocaleDateString(
    'es-ES',
    long
      ? { weekday: 'long', day: 'numeric', month: 'long' }
      : { weekday: 'short', day: 'numeric', month: 'short' },
  );
  return `${day}, a las ${timeEs(date)}`;
}

export function lastChance(window: PickupWindow) {
  return window.open.at(-1)?.to ?? window.holdEnds;
}

const payment = {
  en: homeShop.payment
    .map((method) => (method === 'Apple Pay' ? method : method.toLowerCase()))
    .join(', ')
    .replace(/, ([^,]*)$/, ' or $1'),
  es: 'tarjeta, Apple Pay o efectivo',
};

const spanishDays: Record<string, string> = { Mon: 'Lun', 'Tue–Sat': 'Mar–sáb', Sun: 'Dom' };
export const shopHours = {
  en: homeShop.hours.map(([day, hours]) => `${day} ${hours}`).join(', '),
  es: homeShop.hours
    .map(([day, hours]) => {
      const time =
        hours === 'Closed'
          ? 'cerrado'
          : hours.replace(
              /(\d+)(am|pm)/g,
              (_, hour, period) => String((Number(hour) % 12) + (period === 'pm' ? 12 : 0)) + ':00',
            );
      return `${spanishDays[day] ?? day} ${time}`;
    })
    .join(', '),
};

function pieceLine(item: ReservationItem, locale: Locale) {
  const piece = catalog.get(item.slug);
  const size = locale === 'es' ? 'talla' : 'size';
  if (!piece) return `- ${item.slug}, ${size} ${item.size}`;
  const { name, color, price } = messagePiece(piece, locale);
  return `- ${name}, ${color}, ${size} ${item.size}${item.qty > 1 ? ` ×${item.qty}` : ''} · $${(price * item.qty).toLocaleString('en-US')}`;
}

function expires(line: ReservationItem, at: Date) {
  const endedBy = [line.collectedAt, line.cancelledAt].some(
    (mark) => mark && Date.parse(mark) <= at.getTime(),
  );
  return !endedBy && (!line.releasedAt || Date.parse(line.releasedAt) >= at.getTime());
}

export function messagesFor(reservation: Reservation): Message[] {
  const { locale, ref } = reservation;
  const created = new Date(reservation.createdAt);
  const window = pickupWindow(homeShop, created);
  const lang = locale === 'es' ? 'es' : 'en';
  const label = lang === 'es' ? whenEs : when;
  const time = lang === 'es' ? timeEs : timeOnly;
  const link = `${site}/reservations?ref=${ref}&code=${reservation.code}`;
  const until = lastChance(window);
  const sameDay = window.ready.toDateString() === created.toDateString();
  const todayFrom = lang === 'es' ? 'hoy desde las ' : 'today from ';
  const closesOnReady = window.open[0]?.to;

  const messages: Message[] = [
    {
      kind: 'email',
      name: 'Confirmation',
      sendAt: created,
      ...emailCopy(
        templates.Confirmation[lang]({
          first: reservation.name.trim().split(' ')[0],
          ref,
          lines: reservation.items.map((item) => pieceLine(item, lang)),
          where:
            lang === 'es'
              ? `nuestra tienda en ${homeShop.street}, Red Hook, ${homeShop.city}`
              : `our shop at ${homeShop.street}, Red Hook, ${homeShop.city}`,
          ready: sameDay ? todayFrom + time(window.ready) : label(window.ready, true),
          until: label(until, true),
          payment: payment[lang],
          hours: shopHours[lang],
          link,
        }),
      ),
    },
    {
      kind: 'text',
      name: 'Ready to collect',
      sendAt: window.ready,
      body: templates['Ready to collect'][lang]({
        where: homeShop.shortAddress,
        ref,
        close: closesOnReady && time(closesOnReady),
        until: label(until),
        payment: payment[lang],
      }),
    },
  ];

  const lastDay = window.open.at(-1);
  if (lastDay && lastDay.from.toDateString() !== window.ready.toDateString()) {
    messages.push({
      kind: 'text',
      name: 'Reminder',
      sendAt: lastDay.from,
      body: templates.Reminder[lang]({
        where: homeShop.shortAddress,
        ref,
        until: time(lastDay.to),
      }),
    });
  }

  if (reservation.items.some((line) => expires(line, window.holdEnds))) {
    messages.push({
      kind: 'text',
      name: 'Hold expired',
      sendAt: window.holdEnds,
      body: templates['Hold expired'][lang](ref),
    });
  }

  const cancellation = reservation.items.flatMap((line) =>
    line.cancelledAt ? [Date.parse(line.cancelledAt)] : [],
  );
  if (cancellation.length) {
    messages.push({
      kind: 'text',
      name: 'Cancellation',
      sendAt: new Date(Math.min(...cancellation)),
      body: templates.Cancellation[lang](ref, link),
    });
  }

  return messages.sort((a, b) => a.sendAt.getTime() - b.sendAt.getTime());
}

export function backInStockFor(piece: Product, size: string, locale: Locale, at: Date): Message {
  const { name } = messagePiece(piece, locale);
  const where =
    locale === 'es'
      ? `nuestra tienda de Red Hook en ${homeShop.shortAddress}`
      : `our Red Hook shop at ${homeShop.shortAddress}`;
  return {
    kind: 'email',
    name: 'Back in stock',
    sendAt: at,
    ...emailCopy(
      templates['Back in stock'][locale]({
        piece: name,
        size,
        where,
        link: site + '/product/' + piece.slug,
      }),
    ),
  };
}

export function messagesForHem(
  ticket: Pick<HemTicket, 'ref' | 'readyAt' | 'locale' | 'customerName'>,
): Message[] {
  if (!ticket.readyAt) return [];
  const name = 'Hem ready';
  return [
    {
      name,
      kind: 'text',
      sendAt: new Date(ticket.readyAt),
      body: templates[name][ticket.locale]({
        first: ticket.customerName.split(' ')[0],
        address: homeShop.street + ', ' + homeShop.name + ', ' + homeShop.city,
        ref: ticket.ref,
      }),
    },
  ];
}
