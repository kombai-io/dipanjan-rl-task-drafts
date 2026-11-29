import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

if (process.env.DATABASE_URL)
  throw new Error('Reset is available only for the local development database.');
if (
  process.env.ST_DB_DIR ||
  process.env.SHOP_SYSTEM_JOURNAL ||
  process.env.ST_MAIL_DIR ||
  process.env.MESSAGING_DATA_DIR
)
  throw new Error('Use the default local data paths for reset.');
for (const path of [
  '../.data/mail',
  '../.data/db',
  '../.data/messaging',
  '../.data/shop-system/journal.json',
]) {
  await rm(fileURLToPath(new URL(path, import.meta.url)), { recursive: true, force: true });
}
console.log('Local data cleared. The next startup reads the committed seed.');
