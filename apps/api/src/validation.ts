import type { Response } from 'express';
import type { z } from 'zod';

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
