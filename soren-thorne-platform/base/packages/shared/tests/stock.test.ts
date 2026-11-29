import { describe, it, expect } from 'vitest';
import { liveStock } from '../stock.ts';
import type { Movement, StockExport } from '../types.ts';

describe('movement replay', () => {
  it('applies only movements after the export through the requested instant', () => {
    const start: StockExport = {
      exportedAt: '2025-05-02T07:00:00Z',
      stock: { knit: { 'red-hook': { S: 2 } } },
    };
    const movement = (minute: number, qty: number): Movement => ({
      at: '2025-05-02T07:' + String(minute).padStart(2, '0') + ':00Z',
      type: 'delivery',
      shop: 'red-hook',
      slug: 'knit',
      size: 'S',
      qty,
    });
    const changes = [movement(0, 4), movement(2, 3), movement(5, 1)];
    expect(liveStock(start, changes, new Date('2025-05-02T07:02:00Z')).knit['red-hook'].S).toBe(5);
    expect(start.stock.knit['red-hook'].S).toBe(2);
  });
});
