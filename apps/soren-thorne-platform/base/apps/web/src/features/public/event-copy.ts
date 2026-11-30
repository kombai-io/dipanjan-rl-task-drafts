import type { ShopEvent } from '@st/shared/contracts/catalog';
import { usePublicLocale } from './page.tsx';
import { eventSlug } from './calendar.ts';
export function useEventCopy(event: ShopEvent) {
  const { t, locale } = usePublicLocale();
  const slug = eventSlug(event);
  return {
    slug,
    title:
      locale === 'es'
        ? (event.spanish?.title ??
          t('eventItems.' + slug + '.title', { defaultValue: event.title }))
        : event.title,
    note:
      locale === 'es'
        ? (event.spanish?.note ?? t('eventItems.' + slug + '.note', { defaultValue: event.note }))
        : event.note,
  };
}
