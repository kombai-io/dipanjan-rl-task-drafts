// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { getStoreId, now } from './index.ts';
import { options, readCart, saveCart, addToCart } from './cart.ts';
import { localStamp } from '@st/shared/time';
import { apiPath } from '@st/shared/browser-clock';

afterEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});
it('remembers an open shop and ignores a closed or unknown selection', () => {
  history.replaceState(null, '', '/?store=greenpoint');
  expect(getStoreId()).toBe('greenpoint');
  expect(localStorage.getItem('st-store')).toBe('greenpoint');
  history.replaceState(null, '', '/?store=williamsburg');
  expect(getStoreId()).toBe('greenpoint');
});
it('keeps a fixed clock in this origin and preserves request parameters', () => {
  history.replaceState(null, '', '/?now=2025-05-09T11:43');
  expect(localStamp(now())).toBe('2025-05-09T11:43');
  history.replaceState(null, '', '/');
  expect(
    new URL(apiPath('/api/web/stock?shop=red-hook'), location.origin).searchParams.get('asOf'),
  ).toBe('2025-05-09T11:43');
});
it('reads existing baskets and keeps the source slot values', () => {
  const item = {
    slug: 'cotton-knit',
    name: 'Cotton knit',
    color: 'Blue',
    size: 'M',
    brand: 'Studio',
    image: '/knit.jpg',
    price: 85,
    storeId: 'red-hook',
  };
  saveCart([{ ...item, qty: 1 }]);
  addToCart(item);
  expect(readCart()[0].qty).toBe(2);
  expect(options.map((option) => option.value)).toEqual([
    'Today, after 3pm',
    'Tomorrow, from 11am',
    'Later this week',
  ]);
});
