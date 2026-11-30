import { customerJobs } from './routes/web/customer-privacy-jobs.ts';
import { makeOfficeJobs } from './routes/office/office-jobs.ts';
import { createApi } from './app.ts';
import { openDatabase } from './db/index.ts';
import { registerPlatformRoutes } from './routes/platform.ts';
import { ShopSystemClient } from './shop-system/client.ts';
import { clock } from './lib/clock.ts';
import { lastSearchBuild } from './search/index.ts';
import { importStockExport, indexImportedExport } from './search/import.ts';
import { jobsEnabled, startJobRunner } from './jobs/runner.ts';
import { platformJobs } from './jobs/platform.ts';
const vendor = new ShopSystemClient(),
  store = await openDatabase(process.env.ST_DB_DIR);
const app = createApi(vendor, store.db);
registerPlatformRoutes(app, store.db, vendor);
const enabled = jobsEnabled();
const stopWorker = enabled
  ? startJobRunner(
      store.db,
      {
        ...platformJobs(store.db, vendor),
        ...customerJobs(store.db, vendor),
        ...makeOfficeJobs(store.db, vendor),
      },
      (error) => app.log.error(error),
    )
  : undefined;
// A fresh installation needs its current catalog even when recurring jobs are disabled.
let indexing: Promise<void> | undefined;
let timer: ReturnType<typeof setInterval> | undefined;
async function bootstrap() {
  const at = clock();
  if (!(await lastSearchBuild(store.db))) {
    await importStockExport(store.db, vendor, at);
    await indexImportedExport(store.db, vendor, at);
  }
  clearInterval(timer);
}
function checkInitialCatalog() {
  indexing ??= bootstrap()
    .catch((e) => app.log.error(e))
    .finally(() => {
      indexing = undefined;
    });
}
timer = setInterval(checkInitialCatalog, 15000);
timer.unref();
checkInitialCatalog();
app.addHook('onClose', async () => {
  clearInterval(timer);
  await Promise.all([indexing, stopWorker?.()]);
  await store.close();
});
await app.listen({
  port: Number(process.env.API_PORT ?? 4000),
  host: process.env.HOST ?? '127.0.0.1',
});
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.once(signal, () => {
    void app.close();
  });
