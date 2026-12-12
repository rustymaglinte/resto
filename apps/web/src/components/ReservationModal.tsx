import { useState, type FormEvent } from 'react';
import { formatTime, restaurant, telHref } from '@lutong-bahay/shared/restaurant';
import {
  addDays,
  buildMailto,
  EMPTY,
  MAX_DAYS_AHEAD,
  NOTES_MAX,
  OCCASIONS,
  restaurantNow,
  slotsFor,
  validate,
  type Errors,
  type Form,
} from '@lutong-bahay/shared/reservation';
import { Button } from './Button';
import { Modal } from './Modal';
import styles from './ReservationModal.module.css';
import { useLang } from '../i18n/lang';
import { labels } from '../i18n/labels';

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
