import type { ReactNode } from 'react';
import { addDays, formatDateLong, restaurantNow } from '@lutong-bahay/shared/reservation';
import styles from './admin.module.css';

/**
 * ← [date] → day switcher with a "Today" shortcut, used by the Reservations and Orders screens.
 * `pastOnly` stops at today (orders can't be in the future; reservations can).
 */
export function DayPicker({
  date,
  onChange,
  pastOnly = false,
  children,
}: {
  date: string;
  onChange: (date: string) => void;
  pastOnly?: boolean;
  /** Extra info shown after the date, e.g. the day's total. */
  children?: ReactNode;
}) {
  const today = restaurantNow().date;
  return (
    <div className={styles.dayPicker}>
      <button type="button" className={styles.secondary} onClick={() => onChange(addDays(date, -1))} aria-label="Previous day">
        ←
      </button>
      <input
        type="date"
        value={date}
        max={pastOnly ? today : undefined}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        aria-label="Date"
      />
      <button
        type="button"
        className={styles.secondary}
        onClick={() => onChange(addDays(date, 1))}
        disabled={pastOnly && date >= today}
        aria-label="Next day"
      >
        →
      </button>
      {date !== today && (
        <button type="button" className={styles.linkButton} onClick={() => onChange(today)}>
          Today
        </button>
      )}
      <strong>{formatDateLong(date)}</strong>
      {children}
    </div>
  );
}
