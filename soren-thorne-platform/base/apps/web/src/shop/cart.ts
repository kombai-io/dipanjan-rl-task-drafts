import { collectionOptions } from '@st/shared/contracts/customer-reservation';
import { z } from 'zod';

const line = z.object({
  slug: z.string(),
  size: z.string(),
  storeId: z.string(),
  name: z.string(),
  brand: z.string(),
  color: z.string(),
  price: z.number().nonnegative(),
  image: z.string(),
  qty: z.number().int().positive(),
});
export type CartItem = z.infer<typeof line>;
const key = 'st-pickup-cart';
let memory: CartItem[] = [];
export function readCart() {
  try {
    const value = localStorage.getItem(key);
    if (value) memory = line.array().parse(JSON.parse(value));
    else memory = [];
  } catch {
    /* private mode */
  }
  return memory;
}
export function saveCart(items: CartItem[]) {
  memory = items;
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {}
  window.dispatchEvent(new Event('st:cart'));
}
export const cartKey = (row: Pick<CartItem, 'slug' | 'size' | 'storeId'>) =>
  [row.slug, row.size, row.storeId].join('/');

export function addToCart(item: Omit<CartItem, 'qty'>, capacity = Number.POSITIVE_INFINITY) {
  const items = readCart().map((row) => ({ ...row }));
  const hit = items.find((row) => cartKey(row) === cartKey(item));
  if ((hit?.qty ?? 0) >= capacity) return false;
  if (hit) hit.qty += 1;
  else items.push({ ...item, qty: 1 });
  saveCart(items);
  window.dispatchEvent(new Event('st:open-cart'));
  return true;
}
export const options = [
  { value: collectionOptions[0], label: 'today', detail: 'after', receipt: 'when1' },
  { value: collectionOptions[1], label: 'tomorrow', detail: 'from', receipt: 'when2' },
  { value: collectionOptions[2], label: 'week', detail: 'hold', receipt: 'when3' },
] as const;
