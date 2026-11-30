import { resolve, dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { shopTime } from '@st/shared/time';
import { createProvider } from './app.ts';
import { ProviderStore } from './store.ts';
import { startCallbacks, dispatchReceipts } from './hooks.ts';
const root = dirname(createRequire(import.meta.url).resolve('@st/shared/time'));
const home = resolve(root, '../..');
const path =
  process.env.MESSAGING_DATA_DIR ??
  (process.env.ST_DB_DIR && process.env.ST_DB_DIR !== 'memory://'
    ? join(dirname(process.env.ST_DB_DIR), 'messaging')
    : join(home, '.data', 'messaging'));
const store = new ProviderStore(join(path, 'provider.sqlite'));
store.importHistory(join(home, 'messaging', 'seed', 'history.json'));
const clock = () =>
  process.env.ST_CLOCK ? (shopTime(process.env.ST_CLOCK) ?? new Date()) : new Date();
const url = 'http://127.0.0.1:' + (process.env.API_PORT ?? 4000) + '/api/hooks/messaging';
const app = createProvider(store, clock, undefined, (id, at) =>
  dispatchReceipts(store, at, url, fetch, id, () => new Date()),
);
const stop = startCallbacks(store, clock, url);
app.addHook('onClose', async () => {
  await stop();
  store.close();
});
await app.listen({ port: Number(process.env.MESSAGING_PORT ?? 4200), host: '127.0.0.1' });
for (const signal of ['SIGTERM', 'SIGINT'] as const)
  process.once(signal, () => {
    void app.close();
  });
