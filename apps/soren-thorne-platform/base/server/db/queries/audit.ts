import type { Database } from '../index.ts';
import { auditLog } from '../schema.ts';

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
export type Store = Database | Transaction;
export type AuditEntry = Omit<typeof auditLog.$inferInsert, 'id'>;

export async function recordAudit(store: Store, entry: AuditEntry) {
  await store.insert(auditLog).values(entry);
}
