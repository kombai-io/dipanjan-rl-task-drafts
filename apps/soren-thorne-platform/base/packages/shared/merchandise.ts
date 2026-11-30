import type { Product } from './contracts/catalog.ts';

type Copy = Pick<Product, 'name' | 'color' | 'description' | 'materials' | 'care' | 'origin'> & {
  details: Record<string, string>;
};
export type MerchandiseBook = {
  pieces: Record<string, Copy>;
  brands: Record<string, string>;
  categories: Record<string, string>;
};
export function translatePiece(piece: Product, book?: MerchandiseBook): Product {
  const entry = book?.pieces[piece.slug];
  const localized = entry
    ? {
        ...piece,
        ...entry,
        details: piece.details.map((detail, index) => entry.details[index] ?? detail),
      }
    : piece;
  return { ...localized, ...piece.spanish };
}
