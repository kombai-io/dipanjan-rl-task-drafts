type Ready = { where: string; ref: string; close?: string; until: string; payment: string };
type Reminder = { where: string; ref: string; until: string };

export const reservationTexts = {
  en: {
    ready: ({ where, ref, close, until, payment }: Ready) =>
      `Søren & Thorne: your pieces are ready at ${where} (ref ${ref}). We’re open until ${close ?? 'close'} today, and we’ll hold them until ${until}. Pay in the shop by ${payment}. Reply STOP to opt out.`,
    reminder: ({ where, ref, until }: Reminder) =>
      `Søren & Thorne: a reminder that your pieces (ref ${ref}) are waiting at ${where} until ${until} today. Reply STOP to opt out.`,
    expired: (ref: string) =>
      `Søren & Thorne: the hold for reservation ${ref} has ended. Any pieces still at the counter are going back on the floor. Reply STOP to opt out.`,
    cancelled: (ref: string, link: string) =>
      `Søren & Thorne: we’ve recorded the cancellation for reservation ${ref}. You can see the reservation at ${link}. Reply STOP to opt out.`,
  },
  es: {
    ready: ({ where, ref, close, until, payment }: Ready) =>
      `Søren & Thorne: tu reserva está lista en ${where} (ref. ${ref}). ${close ? `Hoy abrimos hasta las ${close}` : 'Puedes venir hasta la hora de cierre'}. Te guardamos las prendas hasta el ${until}. Puedes pagar en la tienda con ${payment}. Responde STOP para dejar de recibir mensajes.`,
    reminder: ({ where, ref, until }: Reminder) =>
      `Søren & Thorne: tu reserva (ref. ${ref}) te espera en ${where} hasta las ${until} de hoy. Responde STOP para dejar de recibir mensajes.`,
    expired: (ref: string) =>
      `Søren & Thorne: terminó el plazo para recoger tu reserva ${ref}. Las prendas que seguían en el mostrador vuelven a la tienda. Responde STOP para dejar de recibir mensajes.`,
    cancelled: (ref: string, link: string) =>
      `Søren & Thorne: registramos la cancelación de tu reserva ${ref}. Puedes consultar la reserva en ${link}. Responde STOP para dejar de recibir mensajes.`,
  },
};
