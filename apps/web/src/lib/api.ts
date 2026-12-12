/** Error from our API, with per-field messages when the server rejected the input. */
export class ApiError extends Error {
  status: number;
  fields: Record<string, string>;
  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

/** Fired when the API says the session is gone (expired, signed out elsewhere, account disabled). */
export const UNAUTHORIZED_EVENT = 'lb:unauthorized';

/** JSON fetch against /api with the login cookie. Throws ApiError on any non-2xx response. */
export async function api<T = void>(path: string, init: { method?: string; body?: unknown; file?: Blob } = {}): Promise<T> {
  // A file (e.g. a photo) is sent as-is with its own type; anything else as JSON.
  const headers = init.file ? { 'Content-Type': init.file.type || 'application/octet-stream' } : init.body === undefined ? undefined : { 'Content-Type': 'application/json' };
  const body = init.file ?? (init.body === undefined ? undefined : JSON.stringify(init.body));
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      method: init.method ?? 'GET',
      credentials: 'same-origin',
      headers,
      body,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Check your connection and try again.');
  }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  if (!res.ok) throw new ApiError(res.status, data.error ?? `Request failed (${res.status}).`, data.fields);
  return data as T;
}
