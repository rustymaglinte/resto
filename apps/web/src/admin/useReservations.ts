import type { AdminReservation, ReservationCounts } from '@lutong-bahay/shared/api';
import { useApi } from './useApi';


const REFRESH_MS = 60_000;

/** Reservations from the API, kept fresh (every minute and when the tab regains focus). */
export function useReservations(query: string) {
  const { data, error, reload } = useApi<{ reservations: AdminReservation[]; counts: ReservationCounts }>(`/admin/reservations${query}`, {
    refreshMs: REFRESH_MS,
  });
  return { data, error: error?.message ?? null, reload };
}
