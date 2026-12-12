import type { Response } from 'express';
import { z } from 'zod';
import { isRealDate } from '@lutong-bahay/shared/reservation';

/** A real calendar date as YYYY-MM-DD ("2026-02-30" is refused, not passed on to Postgres). */
export const isoDate = z.string().refine(isRealDate, 'Use a real date as YYYY-MM-DD.');

const uuidSchema = z.uuid();
/** Ids are UUIDs; anything else can't exist, so routes answer 404 without asking the database. */
export const isUuid = (id: string) => uuidSchema.safeParse(id).success;

/** Sends 400 with one message per field, in the shape the site's forms expect. */
export function sendFieldErrors(res: Response, fields: Record<string, string | undefined>) {
  res.status(400).json({ error: 'Please check the highlighted fields.', fields });
}

/** Validates a request body; on failure sends 400 with the first message per field and returns null. */
export function parseBody<T>(schema: z.ZodType<T>, body: unknown, res: Response): T | null {
  const result = schema.safeParse(body ?? {});
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    fields[key] ??= issue.message;
  }
  sendFieldErrors(res, fields);
  return null;
}
