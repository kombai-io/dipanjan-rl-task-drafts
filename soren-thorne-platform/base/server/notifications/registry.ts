import { confirmationEmail, backInStockEmail } from './email.tsx';
import { reservationTexts } from './text.ts';

type HemText = { first: string; address: string; ref: string };
export const templates = {
  Confirmation: confirmationEmail,
  'Ready to collect': { en: reservationTexts.en.ready, es: reservationTexts.es.ready },
  Reminder: { en: reservationTexts.en.reminder, es: reservationTexts.es.reminder },
  'Hold expired': { en: reservationTexts.en.expired, es: reservationTexts.es.expired },
  Cancellation: { en: reservationTexts.en.cancelled, es: reservationTexts.es.cancelled },
  'Back in stock': backInStockEmail,
  'Hem ready': {
    en: ({ first, address, ref }: HemText) =>
      `Hi ${first}, your trousers are hemmed and ready to try on. Collect them at Søren & Thorne, ${address}. Your ticket is ${ref}. Reply STOP to opt out.`,
    es: ({ first, address, ref }: HemText) =>
      `Hola, ${first}. Ya está listo el bajo de tus pantalones. Ven a probártelos y a recogerlos en Søren & Thorne, ${address}. Tu referencia es ${ref}. Responde STOP para dejar de recibir mensajes.`,
  },
};
