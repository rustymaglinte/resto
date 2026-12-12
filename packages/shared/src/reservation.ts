import { restaurant } from './restaurant.ts';

// Reservation rules, shared by the booking form (instant feedback) and the API (the real check).
// Kept free of React and Node so both can use them; unit-tested in reservation.test.ts.

export type Form = {
  name: string;
  /** Optional: we contact guests by phone. */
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

export const MAX_DAYS_AHEAD = 90;
export const MAX_GUESTS = 20;
export const NAME_MAX = 100;
export const EMAIL_MAX = 254;
export const PHONE_MAX = 30;
export const NOTES_MAX = 500;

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
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
/** "2026-02-30" → false; only real calendar dates in YYYY-MM-DD form. */
export const isRealDate = (iso: string) => ISO_DATE.test(iso) && toISODate(parseDate(iso)) === iso;

/** "Friday, December 18, 2026" */
export const formatDateLong = (iso: string) =>
  parseDate(iso).toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

/**
 * Current date and minute-of-day in the restaurant's time zone (Manila), not the visitor's or the
 * server's, so guests booking from abroad (and a server running in UTC) agree on "today".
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
  if (!isRealDate(iso)) return [];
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
  const name = f.name.trim();
  if (name.length < 2) e.name = 'Please enter your name.';
  else if (name.length > NAME_MAX) e.name = `Please keep your name under ${NAME_MAX} characters.`;
  const email = f.email.trim();
  if (email && (email.length > EMAIL_MAX || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
    e.email = 'Please enter a valid email address, or leave it empty.';
  const phoneDigits = f.phone.replace(/[^\d]/g, '').length;
  if (phoneDigits < 7) e.phone = 'Please enter a phone number we can reach you on.';
  else if (f.phone.length > PHONE_MAX) e.phone = 'That phone number looks too long.';
  const today = restaurantNow().date;
  if (!f.date) e.date = 'Please choose a date.';
  else if (!isRealDate(f.date)) e.date = 'Please choose a valid date.';
  else if (f.date < today) e.date = 'Please choose a date from today onwards.';
  else if (f.date > addDays(today, MAX_DAYS_AHEAD))
    e.date = `We take reservations up to ${MAX_DAYS_AHEAD} days ahead. Please pick an earlier date.`;
  else if (!restaurant.hours[parseDate(f.date).getDay()]) e.date = 'We are closed on that day. Please pick another date.';
  else if (slotsFor(f.date).length === 0) e.date = 'No more tables today. Please pick another date.';
  if (!e.date && !f.time) e.time = 'Please choose a time.';
  // Re-check at submit: a slot can expire while the form is open.
  else if (!e.date && !slotsFor(f.date).includes(f.time)) e.time = 'That time is no longer available. Please choose another.';
  const g = Number(f.guests);
  if (!Number.isInteger(g) || g < 1 || g > MAX_GUESTS) e.guests = `Party size must be between 1 and ${MAX_GUESTS}.`;
  if (!OCCASIONS.includes(f.occasion)) e.occasion = 'Please choose an occasion from the list.';
  if (f.notes.length > NOTES_MAX) e.notes = `Please keep notes under ${NOTES_MAX} characters.`;
  return e;
}

// ─── Status ────────────────────────────────────────────────────────────────────────────────

export const STATUSES = ['pending', 'confirmed', 'declined', 'cancelled', 'completed', 'no_show'] as const;
export type Status = (typeof STATUSES)[number];

export const STATUS_LABELS: Record<Status, string> = {
  pending: 'Waiting for confirmation',
  confirmed: 'Confirmed',
  declined: 'Declined',
  cancelled: 'Cancelled',
  completed: 'Completed',
  no_show: 'No-show',
};

/**
 * Which status changes admins may make. Every booking starts as pending; declined, cancelled,
 * completed and no-show are final.
 */
export const TRANSITIONS: Record<Status, readonly Status[]> = {
  pending: ['confirmed', 'declined', 'cancelled'],
  confirmed: ['completed', 'no_show', 'cancelled'],
  declined: [],
  cancelled: [],
  completed: [],
  no_show: [],
};
export const canTransition = (from: Status, to: Status) => TRANSITIONS[from].includes(to);

/** True once the booking's date and time (Manila) have arrived. */
export function hasStarted(date: string, time: string, now = restaurantNow()): boolean {
  return date < now.date || (date === now.date && toMinutes(time) <= now.minutes);
}

/** Statuses that describe what happened at the table, so they only make sense once the booking time has come. */
const AFTER_START: readonly Status[] = ['completed', 'no_show'];

/**
 * Why a booking can't move to `to` right now, or null if it can. Completed and no-show are final, so
 * they're refused before the booking time: one wrong tap on a future booking couldn't be undone.
 */
export function transitionProblem(r: { status: Status; date: string; time: string }, to: Status, now = restaurantNow()): string | null {
  if (!canTransition(r.status, to)) return `A ${STATUS_LABELS[r.status].toLowerCase()} reservation can't be marked ${STATUS_LABELS[to].toLowerCase()}.`;
  if (AFTER_START.includes(to) && !hasStarted(r.date, r.time, now)) {
    return `This booking hasn't started yet; it can be marked ${STATUS_LABELS[to].toLowerCase()} from ${r.time} on ${r.date}.`;
  }
  return null;
}

// ─── Reference codes ───────────────────────────────────────────────────────────────────────

/** Letters and digits that can't be confused when read aloud or handwritten (no I, L, O, 0, 1). */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 8;

/** "k7q9 x3mp", "K7Q9-X3MP" → "K7Q9X3MP"; null if it can't be a code. */
export function normalizeCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]/g, '');
  if (code.length !== CODE_LENGTH) return null;
  for (const ch of code) if (!CODE_ALPHABET.includes(ch)) return null;
  return code;
}

/** "K7Q9X3MP" → "K7Q9-X3MP" */
export const formatCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
