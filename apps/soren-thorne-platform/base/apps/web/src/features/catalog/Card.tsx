import { useTranslation } from 'react-i18next';
import { ProductCard } from '@st/ui';
import type { Product } from '@st/shared/contracts/catalog';
export function Card({
  product,
  quantities,
  eager,
}: {
  product: Product;
  quantities: Record<string, number>;
  eager?: boolean;
}) {
  const { t } = useTranslation('catalog');
  const left = Object.values(quantities).reduce((sum, n) => sum + n, 0);
  return (
    <ProductCard
      product={product}
      quantities={quantities}
      eager={eager}
      labels={{
        image: t('image', {
          name: product.name,
          color: product.color.toLowerCase(),
          brand: product.brand,
        }),
        colour: t('colour', { color: product.color }),
        newTag: t('new'),
        stock: left === 0 ? t('sold') : left <= 3 ? t('left', { count: left }) : '',
        price: '$' + product.price.toLocaleString('en-US'),
      }}
    />
  );
}
