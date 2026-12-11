import { useState, type FormEvent } from 'react';
import { formatTime, restaurant, telHref } from '../data/restaurant';
import { Button } from './Button';
import { Modal } from './Modal';
import styles from './ReservationModal.module.css';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';

type Form = {
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  occasion: string;
  notes: string;
};
type Errors = Partial<Record<keyof Form, string>>;

const EMPTY: Form = { name: '', email: '', phone: '', date: '', time: '', guests: '2', occasion: '', notes: '' };
const OCCASIONS = ['', 'Birthday', 'Anniversary', 'Family gathering', 'Business meal', 'Other'];

const pad = (n: number) => String(n).padStart(2, '0');
const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
const parseDate = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (iso: string, days: number) => {
  const d = parseDate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
};

const MAX_DAYS_AHEAD = 90;
/** Keeps the mailto: link short enough for every mail app (some truncate around 2,000 characters). */
const NOTES_MAX = 500;

/**
 * Current date and minute-of-day in the restaurant's time zone (Manila), not the visitor's,
 * so guests booking from abroad see the right "today" and the right remaining slots.
 */
function restaurantNow(): { date: string; minutes: number } {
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
function slotsFor(iso: string): string[] {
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

function validate(f: Form): Errors {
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

function buildMailto(f: Form) {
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

export function ReservationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sentHref, setSentHref] = useState<string | null>(null);
  const { lang } = useLang();

  const today = restaurantNow().date;
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  // Recomputed every render (cheap) so today's list drops slots that have passed.
  const slots = slotsFor(form.date);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value };
      if (key === 'date' && !slotsFor(value).includes(f.time)) next.time = '';
      return next;
    });
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  // Start fresh each time the dialog opens (instead of a reset timer after closing, which could
  // fire after a quick reopen). React's "adjust state when a prop changes" pattern.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setSentHref(null);
      setErrors({});
    }
  }

  const handleClose = onClose;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`res-${first}`)?.focus();
      return;
    }
    const href = buildMailto(form);
    window.location.href = href;
    setSentHref(href);
    setForm(EMPTY);
  };

  const field = (key: keyof Form) => ({
    id: `res-${key}`,
    name: key,
    value: form[key],
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `res-${key}-err` : undefined,
  });
  const err = (key: keyof Form) =>
    errors[key] && (
      <span id={`res-${key}-err`} className={styles.error} role="alert">
        {errors[key]}
      </span>
    );

  return (
    // The form is English-only; its translated buttons carry lang={lang}.
    <Modal open={open} onClose={handleClose} lang="en" title={sentHref ? 'Almost there!' : 'Reserve a table'}>
      {sentHref ? (
        <div className={styles.done}>
          <h3>Salamat!</h3>
          <p>
            Your email app should now be open with your reservation details filled in. Just press <strong>Send</strong>{' '}
            and we will confirm your table by reply.
          </p>
          <p className={styles.note}>
            Nothing opened? <a href={sentHref}>Try again</a>, or email us directly at{' '}
            <a href={`mailto:${restaurant.email}`}>{restaurant.email}</a> or call{' '}
            <a href={telHref}>{restaurant.phone}</a>.
          </p>
          <div>
            <Button onClick={handleClose} lang={lang}>
              {labels.done[lang]}
            </Button>
          </div>
        </div>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          <p className={styles.lead}>
            Tell us when you would like to visit. We will open an email to {restaurant.email} with your details ready
            to send.
          </p>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="res-name">Full name</label>
            <input {...field('name')} autoComplete="name" onChange={(e) => set('name', e.target.value)} />
            {err('name')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-email">Email</label>
            <input {...field('email')} type="email" autoComplete="email" onChange={(e) => set('email', e.target.value)} />
            {err('email')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-phone">Phone</label>
            <input {...field('phone')} type="tel" autoComplete="tel" onChange={(e) => set('phone', e.target.value)} />
            {err('phone')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-date">Date</label>
            <input
              {...field('date')}
              type="date"
              min={today}
              max={maxDate}
              onChange={(e) => set('date', e.target.value)}
            />
            {err('date')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-time">Time</label>
            <select {...field('time')} disabled={!slots.length} onChange={(e) => set('time', e.target.value)}>
              <option value="">{form.date ? (slots.length ? 'Select a time' : 'No times available') : 'Pick a date first'}</option>
              {slots.map((s) => (
                <option key={s} value={s}>
                  {formatTime(s)}
                </option>
              ))}
            </select>
            {err('time') || <span className={styles.hint}>Philippine time (PHT)</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-guests">Guests</label>
            <input
              {...field('guests')}
              type="number"
              inputMode="numeric"
              min={1}
              max={20}
              onChange={(e) => set('guests', e.target.value)}
            />
            {err('guests') || <span className={styles.hint}>For groups over 20, please email us.</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-occasion">Occasion (optional)</label>
            <select {...field('occasion')} onChange={(e) => set('occasion', e.target.value)}>
              {OCCASIONS.map((o) => (
                <option key={o} value={o}>
                  {o || 'None'}
                </option>
              ))}
            </select>
          </div>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="res-notes">Notes (optional)</label>
            <textarea
              maxLength={NOTES_MAX}
              {...field('notes')}
              placeholder="Allergies, high chair, seating preference…"
              onChange={(e) => set('notes', e.target.value)}
            />
          </div>

          <div className={styles.actions}>
            <Button type="submit" size="lg" solid lang={lang}>
              {labels.requestReservation[lang]}
            </Button>
            <span className={styles.note}>Your reservation is confirmed once we reply.</span>
          </div>
        </form>
      )}
    </Modal>
  );
}
