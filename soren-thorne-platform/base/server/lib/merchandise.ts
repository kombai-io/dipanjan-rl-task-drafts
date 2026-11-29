import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Product } from '@st/shared/contracts/catalog';
import { translatePiece, type MerchandiseBook } from '@st/shared/merchandise';
import { serverRoot } from '../db/index.ts';

let spanish: MerchandiseBook;
export function localizedPiece(piece: Product, locale: 'en' | 'es'): Product {
  if (locale === 'en') return piece;
  spanish ??= JSON.parse(
    readFileSync(join(serverRoot, '../apps/web/src/i18n/es/merchandise.json'), 'utf8'),
  );
  const copy = translatePiece(piece, spanish);
  return { ...copy, category: spanish.categories[piece.category] ?? piece.category };
}
