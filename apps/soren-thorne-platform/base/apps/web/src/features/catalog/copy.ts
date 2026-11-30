import { useTranslation } from 'react-i18next';
import type { Product } from '@st/shared/contracts/catalog';
import { translatePiece, type MerchandiseBook } from '@st/shared/merchandise';

export function useProductCopy() {
  const { i18n } = useTranslation('merchandise');
  const locale = i18n.resolvedLanguage === 'es' ? 'es' : 'en';
  const book: MerchandiseBook | undefined = i18n.getResourceBundle(locale, 'merchandise');
  return {
    book,
    piece: (product: Product) => (locale === 'en' ? product : translatePiece(product, book)),
  };
}
