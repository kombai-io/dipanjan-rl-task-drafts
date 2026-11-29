import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  accountKey,
  saveWishlist,
  useAccountWishlist,
  wishlistKey,
  type SavedPiece,
} from '../account/api.ts';
import { useSession } from '../account/session.ts';

type Wishlist = { slugs: string[]; items: SavedPiece[] };

export function useWishlist(slug: string, size?: string) {
  const session = useSession();
  const profile = session.data?.profile;
  const cache = useQueryClient();
  const saved = useAccountWishlist(profile?.id);
  const key = wishlistKey(profile?.id);
  const change = useMutation({
    mutationFn: (next: boolean) => saveWishlist(slug, next, next ? size : undefined),
    onMutate: async (next) => {
      await cache.cancelQueries({ queryKey: key });
      const previous = cache.getQueriesData<Wishlist>({ queryKey: key });
      cache.setQueriesData<Wishlist>({ queryKey: key }, (current) => {
        if (!current) return current;
        const items = current.items.filter((piece) => piece.slug !== slug);
        if (next)
          items.push({
            slug,
            size: size ?? current.items.find((piece) => piece.slug === slug)?.size ?? null,
          });
        return { items, slugs: items.map((piece) => piece.slug) };
      });
      return previous;
    },
    onError: (_error, _next, previous) => {
      previous?.forEach(([query, data]) => cache.setQueryData(query, data));
    },
    onSettled: () =>
      Promise.all([
        cache.invalidateQueries({ queryKey: key }),
        cache.invalidateQueries({ queryKey: [...accountKey, profile?.id, 'wishlist'] }),
      ]),
  });
  const chosen = saved.data?.slugs.includes(slug) ?? false;
  return {
    chosen,
    signedIn: Boolean(profile),
    pending: session.isPending || change.isPending || (Boolean(profile) && saved.isPending),
    failed: session.isError || saved.isError,
    retry: () => {
      void (session.isError ? session.refetch() : saved.refetch());
    },
    async toggle() {
      if (!profile) return false;
      await change.mutateAsync(!chosen);
      return !chosen;
    },
  };
}
