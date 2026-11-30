import { afterAll, beforeAll, expect, it } from 'vitest';
import { openDatabase } from '../index.ts';
import { callbackList } from '@st/shared/contracts/customer-request';
import { callbackPage, newCallback, readCallback, updateCallback } from './customer-requests.ts';
let conn: Awaited<ReturnType<typeof openDatabase>>;
beforeAll(async () => {
  conn = await openDatabase('memory://', '');
});
afterAll(() => conn.close());
const at = new Date('2026-11-13T19:00:00Z');
const user = { role: 'associate', shopId: 'greenpoint', email: 'oona@sorenandthorne.com' };
it("lists a shop's call-backs and limits historical views", async () => {
  for (const shop of ['red-hook', 'greenpoint', 'fort-greene']) {
    const list = await callbackPage(
      conn.db,
      shop,
      at,
      callbackList.parse({ sort: 'customer', direction: 'desc' }),
    );
    expect(list.rows.length).toBeGreaterThan(0);
    expect(list.rows.map((r) => r.customer)).toEqual(
      list.rows
        .map((r) => r.customer)
        .sort()
        .reverse(),
    );
    for (const r of list.rows)
      expect((await readCallback(conn.db, r.id, shop, at)).thread[0].actor).toBe(r.owner);
    expect(
      (await callbackPage(conn.db, shop, new Date('2026-11-01'), callbackList.parse({}))).total,
    ).toBe(0);
  }
});
it('a call-back needs an eligible owner and a confirmed outcome', async () => {
  const input = {
    customer: 'Clara',
    phone: '718-555-0129',
    piece: 'Overshirt',
    size: 'L',
    owner: user.email,
    due: '2026-11-20',
    note: 'Ask about sleeve width.',
    key: 'unit-callback',
  };
  const later = new Date(at.getTime() + 3600000);
  const r = await newCallback(conn.db, user, at, input);
  expect((await newCallback(conn.db, user, at, input)).id).toBe(r.id);
  await expect(readCallback(conn.db, r.id, 'red-hook', at)).rejects.toThrow('could not be found');
  await expect(
    updateCallback(conn.db, r.id, user, at, {
      action: 'assign',
      version: 1,
      owner: 'maya@sorenandthorne.com',
      due: input.due,
    }),
  ).rejects.toThrow('this shop');
  const noted = await updateCallback(conn.db, r.id, user, later, {
    action: 'note',
    version: 1,
    note: 'Customer will call tomorrow.',
  });
  expect(noted.request.status).toBe('open');
  await expect(
    updateCallback(conn.db, r.id, user, later, {
      action: 'close',
      version: 1,
      outcome: 'Discussed.',
    }),
  ).rejects.toThrow('has changed');
  const closed = await updateCallback(conn.db, r.id, user, later, {
    action: 'close',
    version: 2,
    outcome: 'Measurements given.',
  });
  expect(closed.request.status).toBe('closed');
  expect(closed.thread).toHaveLength(3);
  expect((await readCallback(conn.db, r.id, user.shopId, at)).request.status).toBe('open');
});
