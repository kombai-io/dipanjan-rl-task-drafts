import { createContext, useContext, type ImgHTMLAttributes } from 'react';
import type { MediaMap } from '@st/shared/contracts/media';
import { apiPath } from '@st/shared/browser-clock';
export const PhotoContext = createContext<{ images: MediaMap; locale: 'en' | 'es' }>({
  images: {},
  locale: 'en',
});
export function Photograph({ src, alt, ...attributes }: ImgHTMLAttributes<HTMLImageElement>) {
  const { images, locale } = useContext(PhotoContext);
  const change = src ? images[src] : undefined;
  const current = change?.src ?? src;
  return (
    <img
      {...attributes}
      src={current?.startsWith('/api/') ? apiPath(current) : current}
      alt={alt === '' ? '' : (change?.[locale] ?? alt)}
    />
  );
}
