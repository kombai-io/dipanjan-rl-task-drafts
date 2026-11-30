import { useQuery } from '@tanstack/react-query';
import { publicEventSlug, type ShopEvent } from '@st/shared/contracts/catalog';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';

export { publicEventSlug as eventSlug };

export function usePublicEvents() {
  const at = now();
  return useQuery({
    queryKey: ['public-events', localStamp(at)],
    queryFn: async ({ signal }): Promise<ShopEvent[]> => {
      const response = await fetch(apiPath('/api/web/events', at), { signal });
      if (!response.ok) throw new Error('Calendar unavailable');
      const events: ShopEvent[] = await response.json();
      return events.sort((first, second) => first.date.localeCompare(second.date));
    },
  });
}
