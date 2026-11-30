import { useProductCopy } from './copy.ts';
import { useQuery } from '@tanstack/react-query';
import { apiPath, now } from '@st/shared/browser-clock';
import { localStamp } from '@st/shared/time';
import type { Product } from '@st/shared/contracts/catalog';
import type { Stock } from '@st/shared/types';

export function useCatalog(enabled = true, { localize = true } = {}) {
  const at = now();
  const copy = useProductCopy();
  return useQuery({
    queryKey: ['catalog', localStamp(at)],
    enabled,
    select: localize ? (rows) => rows.map(copy.piece) : undefined,
    queryFn: async (): Promise<Product[]> => {
      const response = await fetch(apiPath('/api/web/catalog', at));
      if (!response.ok) throw new Error('Catalog unavailable');
      return response.json();
    },
  });
}

export function useProduct(slug: string) {
  const at = now();
  const copy = useProductCopy();
  return useQuery({
    queryKey: ['product', slug, localStamp(at)],
    enabled: Boolean(slug),
    retry: false,
    select: (row) => row && copy.piece(row),
    queryFn: async (): Promise<Product | null> => {
      const response = await fetch(apiPath('/api/web/catalog/' + encodeURIComponent(slug), at));
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Piece unavailable');
      return response.json();
    },
  });
}

type SearchResults = { products: Product[]; stock: Stock };
export function useSearch(q: string, shop: string, enabled = true, { localize = true } = {}) {
  const at = now();
  const copy = useProductCopy();
  return useQuery<SearchResults>({
    queryKey: ['search', q, shop, localStamp(at)],
    enabled,
    select: localize
      ? (result) => ({ ...result, products: result.products.map(copy.piece) })
      : undefined,
    queryFn: async ({ signal }): Promise<SearchResults> => {
      if (!q) return { products: [], stock: {} };
      const params = new URLSearchParams({ q, shop });
      const response = await fetch(apiPath('/api/web/search?' + params, at), { signal });
      if (!response.ok) throw new Error('Search unavailable');
      return response.json();
    },
  });
}
