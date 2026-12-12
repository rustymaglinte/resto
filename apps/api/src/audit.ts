import type { Db, Tx } from './db/client.ts';
import { auditLog } from './db/schema.ts';

/** Audit entries are written inside the change's own transaction, so they can't be lost or orphaned. */
export function audit(
  tx: Db | Tx,
  entry: { actorId: string | null; action: string; entityType: string; entityId: string; details?: Record<string, unknown> },
) {
  return tx.insert(auditLog).values({ ...entry, details: entry.details ?? {} });
}
