export { catalogSlug as slugify } from '@st/shared/contracts/catalog';
import type { Product } from '@st/shared/contracts/catalog';
import type { Stock } from '@st/shared/types';

export const categoryGroups: Record<string, string[]> = {
  Knitwear: ['Knitwear'],
  Outerwear: ['Outerwear'],
  Trousers: ['Trousers', 'Denim'],
  'Skirts & Dresses': ['Skirts', 'Dresses'],
  'Shirts & Tops': ['Shirts', 'Tops'],
  Accessories: ['Accessories', 'Shoes'],
};

export const categorySlugs: Record<string, string> = {
  knitwear: 'Knitwear',
  outerwear: 'Outerwear',
  trousers: 'Trousers',
  'skirts-dresses': 'Skirts & Dresses',
  'shirts-tops': 'Shirts & Tops',
  accessories: 'Accessories',
};

export const pageSize = 48;

export function localProducts(products: Product[], stock: Stock, shop: string) {
  return products.flatMap((product) => {
    const levels = stock[product.slug]?.[shop] ?? {};
    const sizes = product.sizes.filter((size) => levels[size] > 0);
    return sizes.length ? [{ product, levels, sizes }] : [];
  });
}
export type LocalProduct = ReturnType<typeof localProducts>[number];

type Filters = {
  category: string | string[];
  brands: string[];
  sizes: string[];
  colours: string[];
  price: string | string[];
  sort: string;
};

export function inPriceBand(price: number, band: string) {
  if (!band) return true;
  const [low, high] = band.split('-').map(Number);
  return price >= low && price <= high;
}

type MerchandiseOrder = Product & { featuredOrder?: number; arrivalDate?: string };
export function newestFirst(a: LocalProduct, b: LocalProduct) {
  const left = (a.product as MerchandiseOrder).arrivalDate;
  const right = (b.product as MerchandiseOrder).arrivalDate;
  return (
    Number(b.product.isNew) - Number(a.product.isNew) ||
    (left && right ? right.localeCompare(left) : Number(Boolean(right)) - Number(Boolean(left)))
  );
}

function featuredFirst(a: LocalProduct, b: LocalProduct) {
  const left = (a.product as MerchandiseOrder).featuredOrder;
  const right = (b.product as MerchandiseOrder).featuredOrder;
  if (left !== undefined || right !== undefined)
    return (left ?? Number.MAX_SAFE_INTEGER) - (right ?? Number.MAX_SAFE_INTEGER);
  return Number(b.product.isNew) - Number(a.product.isNew);
}

export function filterProducts(rows: LocalProduct[], filters: Filters) {
  const chosenCategories = [filters.category].flat().filter(Boolean);
  const categories = chosenCategories.flatMap((category) => categoryGroups[category] ?? []);
  const prices = [filters.price].flat().filter(Boolean);
  function includes(choices: string[], value: string) {
    return choices.length === 0 || choices.includes(value);
  }
  return rows
    .filter(
      ({ product, sizes }) =>
        (!categories.length || categories.includes(product.category)) &&
        includes(filters.brands, product.brand) &&
        includes(filters.colours, product.color) &&
        (!filters.sizes.length || sizes.some((size) => filters.sizes.includes(size))) &&
        (!prices.length || prices.some((band) => inPriceBand(product.price, band))),
    )
    .sort((a, b) => {
      if (filters.sort === 'asc') return a.product.price - b.product.price;
      if (filters.sort === 'desc') return b.product.price - a.product.price;
      if (filters.sort === 'new')
        return newestFirst(a, b) || a.product.name.localeCompare(b.product.name);
      if (filters.sort === 'featured') return featuredFirst(a, b);
      return 0;
    });
}

const letterSizes = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];
function sizeRank(size: string) {
  const letter = letterSizes.indexOf(size);
  if (letter >= 0) return [0, letter];
  if (size === 'One size') return [1, 0];
  const number = Number(size);
  return Number.isFinite(number) ? [2, number] : [3, 0];
}
export function bySize(a: string, b: string) {
  const [groupA, rankA] = sizeRank(a);
  const [groupB, rankB] = sizeRank(b);
  return groupA - groupB || rankA - rankB || a.localeCompare(b, undefined, { numeric: true });
}

export function facetCounts(
  rows: LocalProduct[],
  values: (row: LocalProduct) => string[],
  order: (a: string, b: string) => number = (a, b) => a.localeCompare(b),
) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    for (const value of values(row)) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts].sort(([a], [b]) => order(a, b));
}
