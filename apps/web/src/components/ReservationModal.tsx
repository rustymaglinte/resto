import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { formatTime, restaurant, telHref } from '@lutong-bahay/shared/restaurant';
import {
  addDays,
  EMPTY,
  formatCode,
  formatDateLong,
  MAX_DAYS_AHEAD,
  MAX_GUESTS,
  NOTES_MAX,
  OCCASIONS,
  restaurantNow,
  slotsFor,
  validate,
  type Errors,
  type Form,
} from '@lutong-bahay/shared/reservation';
import { api, ApiError } from '../lib/api';
import { Button } from './Button';
import { Modal } from './Modal';
import styles from './ReservationModal.module.css';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';

interface Booked {
  code: string;
  date: string;
  time: string;
  guests: number;
}

export function ReservationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState<(Booked & { phone: string }) | null>(null);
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
      setBooked(null);
      setErrors({});
      setFormError(null);
    }
  }

  const focusFirst = (errs: Errors) => {
    const first = Object.keys(errs)[0];
    if (first) document.getElementById(`res-${first}`)?.focus();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    // Check here first for instant feedback; the server checks again with the same rules.
    const errs = validate(form);
    setErrors(errs);
    setFormError(null);
    if (Object.keys(errs).length) return focusFirst(errs);

    setBusy(true);
    try {
      const { reservation } = await api<{ reservation: Booked }>('/reservations', { method: 'POST', body: form });
      setBooked({ ...reservation, phone: form.phone.trim() });
      setForm(EMPTY);
    } catch (err) {
      const apiErr = err as ApiError;
      if (Object.keys(apiErr.fields).length) {
        setErrors(apiErr.fields as Errors);
        focusFirst(apiErr.fields as Errors);
      } else {
        setFormError(apiErr.message);
      }
    } finally {
      setBusy(false);
    }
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
    <Modal open={open} onClose={onClose} lang="en" title={booked ? 'Request received' : 'Reserve a table'}>
      {booked ? (
        <div className={styles.done}>
          <h3>Salamat!</h3>
          <p>
            We have your request for <strong>{booked.guests}</strong> on{' '}
            <strong>
              {formatDateLong(booked.date)} at {formatTime(booked.time)}
            </strong>
            . We will call or text you on <strong>{booked.phone}</strong> to confirm your table.
          </p>
          <div className={styles.code}>
            <span>Your reference</span>
            <strong>{formatCode(booked.code)}</strong>
          </div>
          <p className={styles.note}>
            Keep this code to check your booking at any time. Need to change something? Call us on{' '}
            <a href={telHref}>{restaurant.phone}</a>.
          </p>
          <div className={styles.doneActions}>
            <Link to={`/reservation/${booked.code}`} className={styles.textLink} onClick={onClose} lang={lang}>
              {labels.viewReservation[lang]}
            </Link>
            <Button onClick={onClose} lang={lang}>
              {labels.done[lang]}
            </Button>
          </div>
        </div>
      ) : (
        <form className={styles.form} onSubmit={submit} noValidate>
          <p className={styles.lead}>
            Tell us when you would like to visit. We will call or text you to confirm your table.
          </p>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="res-name">Full name</label>
            <input {...field('name')} autoComplete="name" onChange={(e) => set('name', e.target.value)} />
            {err('name')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-phone">Phone</label>
            <input {...field('phone')} type="tel" autoComplete="tel" onChange={(e) => set('phone', e.target.value)} />
            {err('phone')}
          </div>

          <div className={styles.field}>
            <label htmlFor="res-email">Email (optional)</label>
            <input {...field('email')} type="email" autoComplete="email" onChange={(e) => set('email', e.target.value)} />
            {err('email')}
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
              max={MAX_GUESTS}
              onChange={(e) => set('guests', e.target.value)}
            />
            {err('guests') || (
              <span className={styles.hint}>
                For groups over {MAX_GUESTS}, please call us on <a href={telHref}>{restaurant.phone}</a>.
              </span>
            )}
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
            {err('occasion')}
          </div>

          <div className={`${styles.field} ${styles.full}`}>
            <label htmlFor="res-notes">Notes (optional)</label>
            <textarea
              maxLength={NOTES_MAX}
              {...field('notes')}
              placeholder="Allergies, high chair, seating preference…"
              onChange={(e) => set('notes', e.target.value)}
            />
            {err('notes')}
          </div>

          {formError && (
            <p className={`${styles.error} ${styles.full}`} role="alert">
              {formError} You can also call us on <a href={telHref}>{restaurant.phone}</a>.
            </p>
          )}

          <div className={styles.actions}>
            <Button type="submit" size="lg" solid lang={lang} disabled={busy}>
              {labels.requestReservation[lang]}
            </Button>
            <span className={styles.note}>Your table is confirmed once we call or text you.</span>
          </div>
        </form>
      )}
    </Modal>
  );
}
