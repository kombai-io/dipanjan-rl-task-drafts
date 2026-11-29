import { Photograph } from './Photograph.tsx';
import type { Product } from '@st/shared/contracts/catalog';

type CardLabels = {
  image: string;
  colour: string;
  newTag: string;
  stock: string;
  price: string;
};

export function ProductCard({
  product,
  quantities,
  labels,
  eager = false,
  showBrand = true,
}: {
  product: Product;
  quantities: Record<string, number>;
  labels: CardLabels;
  eager?: boolean;
  showBrand?: boolean;
}) {
  const available = product.sizes.filter((size) => quantities[size] > 0);
  if (available.length === 0) return null;
  return (
    <a
      className="card"
      href={'/product/' + product.slug}
      data-card=""
      data-slug={product.slug}
      data-cat={product.category}
      data-brand={product.brand}
      data-price={product.price}
      data-new={product.isNew ? '1' : '0'}
      data-sizes={available.join(',')}
      data-search={[product.name, product.brand, product.color, product.category]
        .join(' ')
        .toLowerCase()}
    >
      <div className="card-media">
        <Photograph
          src={product.image}
          alt={labels.image}
          width="900"
          height="1200"
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {product.isNew && <span className="tag-new">{labels.newTag}</span>}
      </div>
      <div className="card-body">
        {showBrand && <p className="card-brand">{product.brand}</p>}
        <h3 className="card-name">{product.name}</h3>
        <p className="card-price">{labels.price}</p>
        {labels.stock && <p className="card-low">{labels.stock}</p>}
        <div className="swatches" aria-label={labels.colour}>
          <span className="swatch" style={{ background: product.swatch }} title={product.color} />
        </div>
      </div>
    </a>
  );
}
