import React, { type ReactElement, type ReactNode } from 'react';

export type ConfirmationCopy = {
  first: string;
  ref: string;
  lines: string[];
  where: string;
  ready: string;
  until: string;
  payment: string;
  hours: string;
  link: string;
};

export type BackInStockCopy = { piece: string; size: string; where: string; link: string };
type Email = { subject: string; content: ReactElement<{ children: ReactNode }> };

export const confirmationEmail = {
  en: ({
    first,
    ref,
    lines,
    where,
    ready,
    until,
    payment,
    hours,
    link,
  }: ConfirmationCopy): Email => ({
    subject: `Your reservation at Søren & Thorne (${ref})`,
    content: (
      <section>
        <p>{`Hi ${first},`}</p>
        <p>Thanks for reserving with us. Here’s what we’re putting aside for you:</p>
        <p>{lines.join('\n')}</p>
        <p>{`Where: ${where}\nReady: ${ready}. We’ll text you when it’s at the counter.\nWe hold your pieces for 48 hours, until ${until}.`}</p>
        <p>{`Nothing is charged online. You pay when you collect, by ${payment}. There’s a fitting room set aside for you, so you can try everything on first.`}</p>
        <p>{`Shop hours: ${hours}.\nCheck your reservation: ${link}`}</p>
        <p>{'See you soon,\nSøren & Thorne'}</p>
      </section>
    ),
  }),
  es: ({
    first,
    ref,
    lines,
    where,
    ready,
    until,
    payment,
    hours,
    link,
  }: ConfirmationCopy): Email => ({
    subject: `Tu reserva en Søren & Thorne (${ref})`,
    content: (
      <section>
        <p>{`Hola, ${first}:`}</p>
        <p>Gracias por reservar con nosotros. Te guardamos estas prendas:</p>
        <p>{lines.join('\n')}</p>
        <p>{`Dónde: ${where}\nRecogida: ${ready}. Te escribiremos cuando tu reserva esté en el mostrador.\nTe guardamos las prendas durante 48 horas, hasta el ${until}.`}</p>
        <p>{`Te cobramos al recoger la reserva. Puedes pagar con ${payment}. Te reservamos un probador para que puedas probarte todo antes de pagar.`}</p>
        <p>{`Horario de la tienda: ${hours}.\nConsulta tu reserva: ${link}`}</p>
        <p>{'Hasta pronto,\nSøren & Thorne'}</p>
      </section>
    ),
  }),
};

export const backInStockEmail = {
  en: ({ piece, size, where, link }: BackInStockCopy): Email => ({
    subject: `Back in the shop: ${piece} in ${size}`,
    content: (
      <section>
        <p>{`${piece} in size ${size} is back at ${where}.`}</p>
        <p>{`You can reserve it for pickup here: ${link}`}</p>
        <p>Søren &amp; Thorne</p>
      </section>
    ),
  }),
  es: ({ piece, size, where, link }: BackInStockCopy): Email => ({
    subject: `De vuelta en la tienda: ${piece}, talla ${size}`,
    content: (
      <section>
        <p>{`${piece}, talla ${size}, vuelve a estar en ${where}.`}</p>
        <p>{`Puedes reservar la prenda para recogerla en la tienda: ${link}`}</p>
        <p>Søren &amp; Thorne</p>
      </section>
    ),
  }),
};

export function emailCopy({ subject, content }: Email) {
  const paragraphs = React.Children.toArray(content.props.children).map((child) =>
    React.isValidElement<{ children: ReactNode }>(child)
      ? React.Children.toArray(child.props.children).join('')
      : String(child),
  );
  return { subject, body: paragraphs.join('\n\n') };
}
