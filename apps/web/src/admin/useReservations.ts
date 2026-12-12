import type { Status } from '@lutong-bahay/shared/reservation';
import { useApi } from './useApi';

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

/** Reservations from the API, kept fresh (every minute and when the tab regains focus). */
export function useReservations(query: string) {
  const { data, error, reload } = useApi<{ reservations: AdminReservation[]; counts: Counts }>(`/admin/reservations${query}`, {
    refreshMs: REFRESH_MS,
  });
  return { data, error: error?.message ?? null, reload };
}
