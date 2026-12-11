import { formatTime, restaurant } from '../data/restaurant';

// Reservation rules, kept free of React so they can be unit-tested (see reservation.test.ts).

export type Form = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  notes: string;
};
export type Errors = Partial<Record<keyof Form, string>>;

export const EMPTY: Form = { name: '', email: '', phone: '', date: '', time: '', guests: '2', occasion: '', notes: '' };
export const OCCASIONS = ['', 'Birthday', 'Anniversary', 'Family gathering', 'Business meal', 'Other'];

const pad = (n: number) => String(n).padStart(2, '0');
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const parseDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (iso: string, days: number) => {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

export const MAX_DAYS_AHEAD = 90;
/** Keeps the mailto: link short enough for every mail app (some truncate around 2,000 characters). */
export const NOTES_MAX = 500;

/**
 * Current date and minute-of-day in the restaurant's time zone (Manila), not the visitor's,
 * so guests booking from abroad see the right "today" and the right remaining slots.
 */
export function restaurantNow(): { date: string; minutes: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: restaurant.timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

/** 30-minute reservation slots for a given date, respecting opening hours and last seating. */
export function slotsFor(iso: string): string[] {
  if (!iso) return [];
  const hours = restaurant.hours[parseDate(iso).getDay()];
  if (!hours) return [];
  const slots: string[] = [];
  const last = toMinutes(hours.close) - restaurant.lastSeatingMinutes;
  let t = toMinutes(hours.open);
  // Today (Manila time): only future slots, with a 1h buffer.
  const now = restaurantNow();
  if (iso === now.date) t = Math.max(t, Math.ceil((now.minutes + 60) / 30) * 30);
  for (; t <= last; t += 30) slots.push(fromMinutes(t));
  return slots;
}

export function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'Please enter a valid email address.';
  if (f.phone.replace(/[^\d]/g, '').length < 7) e.phone = 'Please enter a phone number we can reach you on.';
  const today = restaurantNow().date;
  if (!f.date) e.date = 'Please choose a date.';
  else if (f.date < today) e.date = 'Please choose a date from today onwards.';
  else if (f.date > addDays(today, MAX_DAYS_AHEAD))
    e.date = `We take reservations up to ${MAX_DAYS_AHEAD} days ahead. Please pick an earlier date.`;
  else if (!restaurant.hours[parseDate(f.date).getDay()]) e.date = 'We are closed on that day. Please pick another date.';
  else if (slotsFor(f.date).length === 0) e.date = 'No more tables today. Please pick another date.';
  if (!e.date && !f.time) e.time = 'Please choose a time.';
  // Re-check at submit: a slot can expire while the form is open.
  else if (!e.date && !slotsFor(f.date).includes(f.time)) e.time = 'That time is no longer available. Please choose another.';
  const g = Number(f.guests);
  if (!Number.isInteger(g) || g < 1 || g > 20) e.guests = 'Party size must be between 1 and 20.';
  return e;
}

export function buildMailto(f: Form) {
  const when = parseDate(f.date).toLocaleDateString('en-PH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  // Number() normalises inputs like "04" or "1e1" that the number field accepts
  const guests = Number(f.guests);
  const subject = `Table reservation: ${guests} ${guests === 1 ? 'guest' : 'guests'}, ${when} at ${formatTime(f.time)}`;
  const body = [
    `Hello ${restaurant.name},`,
    '',
    'I would like to reserve a table:',
    '',
    `Name: ${f.name}`,
    `Date: ${when}`,
    `Time: ${formatTime(f.time)}`,
    `Guests: ${guests}`,
    ...(f.occasion ? [`Occasion: ${f.occasion}`] : []),
    `Phone: ${f.phone}`,
    `Email: ${f.email}`,
    ...(f.notes.trim() ? ['', 'Notes:', f.notes.trim()] : []),
    '',
    'Thank you!',
  ].join('\n');
  return `mailto:${restaurant.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
