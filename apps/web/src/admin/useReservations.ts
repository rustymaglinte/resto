import { useCallback, useEffect, useState } from 'react';
import type { Status } from '@lutong-bahay/shared/reservation';
import { api, type ApiError } from '../lib/api';

export interface AdminReservation {
  id: string;
  code: string;
  name: string;
  email: string | null;
  phone: string;
  date: string;
  time: string;
  guests: number;
  occasion: string | null;
  notes: string | null;
  status: Status;
  adminNote: string | null;
  createdAt: string;
}
export interface Counts {
  pending: number;
  today: { date: string; bookings: number; guests: number };
}
export interface HistoryEntry {
  status: Status;
  note: string | null;
  createdAt: string;
  actorName: string | null;
}

const REFRESH_MS = 60_000;

/** Loads reservations from the API and keeps them fresh (every minute and when the tab regains focus). */
export function useReservations(query: string) {
  const [data, setData] = useState<{ reservations: AdminReservation[]; counts: Counts } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setData(await api(`/admin/reservations${query}`));
      setError(null);
    } catch (err) {
      setError((err as ApiError).message);
    }
  }, [query]);

  useEffect(() => {
    // Fetch on mount/query change; setState happens after the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const timer = setInterval(load, REFRESH_MS);
    const onFocus = () => document.visibilityState === 'visible' && load();
    document.addEventListener('visibilitychange', onFocus);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [load]);

  return { data, error, reload: load };
}

