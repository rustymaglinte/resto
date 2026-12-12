/**
 * A change the API refused, with the HTTP status and a message staff can act on. Business-logic
 * functions return this instead of throwing, and routes send it as `{ error }` with that status.
 */
export type Refusal = { ok: false; status: 400 | 403 | 404 | 409; error: string };

export const refuse = (status: Refusal['status'], error: string): Refusal => ({ ok: false, status, error });
