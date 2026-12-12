import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../lib/api';

interface State<T> {
  path: string | null;
  data: T | null;
  error: ApiError | null;
}

/**
 * Loads `path` from the API and keeps it fresh. Shared by every admin screen so they all behave the same:
 * - when `path` changes (another date, range, order), the old data is cleared at once, so a screen
 *   never shows one day's numbers under another day's heading;
 * - only the newest request's answer is used, so quick taps can't leave an older answer on screen;
 * - refreshes every `refreshMs` (if given) and whenever the tab becomes visible again.
 * `path: null` means "don't load".
 */
export function useApi<T>(path: string | null, { refreshMs }: { refreshMs?: number } = {}) {
  const [state, setState] = useState<State<T>>({ path, data: null, error: null });
  if (state.path !== path) setState({ path, data: null, error: null });

  const latest = useRef(0);
  const load = useCallback(async () => {
    if (!path) return;
    const id = ++latest.current;
    try {
      const data = await api<T>(path);
      if (id === latest.current) setState({ path, data, error: null });
    } catch (err) {
      // Keep the last good data on a failed refresh; show the error alongside it.
      if (id === latest.current) setState((s) => ({ path, data: s.path === path ? s.data : null, error: err as ApiError }));
    }
  }, [path]);

  useEffect(() => {
    void load();
    const timer = refreshMs ? setInterval(load, refreshMs) : undefined;
    const onVisible = () => document.visibilityState === 'visible' && void load();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      // Answers to requests made for the previous path are ignored. (latest is a request counter,
      // not a DOM ref, so reading its current value here is exactly what's wanted.)
      // eslint-disable-next-line react-hooks/exhaustive-deps
      latest.current++;
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load, refreshMs]);

  /** Replace the data with a fresher copy the screen already has (e.g. the order returned by a change). */
  const mutate = useCallback((data: T) => {
    latest.current++;
    setState({ path, data, error: null });
  }, [path]);

  const current = state.path === path ? state : { data: null, error: null };
  return {
    data: current.data,
    error: current.error,
    loading: current.data === null && current.error === null && path !== null,
    reload: load,
    mutate,
  };
}
