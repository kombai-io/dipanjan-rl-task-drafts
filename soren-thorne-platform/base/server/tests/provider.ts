import { vi } from 'vitest';
import { ProviderStore } from '../../messaging/store.ts';
import { createProvider } from '../../messaging/app.ts';
export function testProvider() {
  const store = new ProviderStore(':memory:');
  const app = createProvider(store, () => new Date());
  const original = globalThis.fetch;
  const fetch = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = new URL(String(input));
    if (!url.pathname.startsWith('/v1/')) return original(input, init);
    const res = await app.inject({
      method: init?.method === 'POST' ? 'POST' : 'GET',
      url: url.pathname + url.search,
      headers: Object.fromEntries(new Headers(init?.headers)),
      payload: init?.body as string | undefined,
    });
    return new Response(res.body, {
      status: res.statusCode,
      headers: { 'content-type': 'application/json' },
    });
  });
  return {
    store,
    fetch,
    close: async () => {
      fetch.mockRestore();
      await app.close();
      store.close();
    },
  };
}
