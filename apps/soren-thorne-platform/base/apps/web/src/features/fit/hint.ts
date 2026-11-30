import { useQuery } from '@tanstack/react-query';
import { localStamp } from '@st/shared/time';
import { now } from '@st/shared/browser-clock';
import { catalogSlug } from '@st/shared/contracts/catalog';
import { accountKey, accountRequest } from '../account/api.ts';
import { useSession } from '../account/session.ts';

export function useFitHint(brand: string) {
  const profile = useSession().data?.profile;
  const at = now();
  const section = 'sizes/' + encodeURIComponent(catalogSlug(brand));
  return useQuery({
    queryKey: [...accountKey, profile?.id, section, localStamp(at)],
    enabled: Boolean(profile),
    retry: false,
    queryFn: ({ signal }) =>
      accountRequest<{ size: string } | null>('/account/' + section, { signal }, at),
  });
}
