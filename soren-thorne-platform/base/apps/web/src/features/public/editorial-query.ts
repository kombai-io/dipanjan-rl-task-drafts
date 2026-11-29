import { useQuery } from '@tanstack/react-query';
import { apiPath } from '@st/shared/browser-clock';
import type {
  OfficeBrand,
  OfficeCollection,
  OfficePost,
} from '@st/shared/contracts/office-catalog';

export function useEditorial<T>(resource: string, enabled = true) {
  const path = apiPath('/api/web/' + resource);
  return useQuery<T | null>({
    queryKey: ['editorial', path],
    enabled,
    retry: false,
    queryFn: async ({ signal }) => {
      const response = await fetch(path, { signal });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Editorial content unavailable');
      return response.json();
    },
  });
}

export function usePublicBrand(id: string) {
  return useEditorial<OfficeBrand>('brands/' + encodeURIComponent(id), Boolean(id));
}
export function usePublicCollection(id: string, enabled: boolean) {
  return useEditorial<OfficeCollection>(
    'collections/' + encodeURIComponent(id),
    enabled && Boolean(id),
  );
}
export function usePublicJournal() {
  return useEditorial<OfficePost[]>('journal');
}
