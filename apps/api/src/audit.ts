import type { Db } from './db/client.ts';
import { auditLog } from './db/schema.ts';

/** Database handle or open transaction: audit entries are written inside the change's own transaction. */
type Tx = Pick<Db, 'insert'>;

export function audit(
  tx: Tx,
  entry: { actorId: string | null; action: string; entityType: string; entityId: string; details?: Record<string, unknown> },
) {
  return tx.insert(auditLog).values({ ...entry, details: entry.details ?? {} });
}
