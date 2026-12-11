// Restaurant details used across the site (navbar, footer, location, reservations, SEO).
// PLACEHOLDER values are marked — replace them with the real details before launch.

export type DayHours = { open: string; close: string } | null; // null = closed
/** Exactly 7 entries, Sunday first. */
export type WeekHours = [DayHours, DayHours, DayHours, DayHours, DayHours, DayHours, DayHours];

export const restaurant = {
  name: 'Lutong Bahay',
  email: 'hello@lutongbahay.com',
  /** Opening hours and reservation slots are in the restaurant's local time. */
  timeZone: 'Asia/Manila',

  // PLACEHOLDER
  phone: '+63 2 8123 4567',
  // PLACEHOLDER
  address: {
    street: '128 Mabini Street, Poblacion',
    city: 'Makati City',
    region: 'Metro Manila',
    postalCode: '1210',
    country: 'PH',
  },

  // PLACEHOLDER — index 0 = Sunday … 6 = Saturday, 24h "HH:MM"
  hours: [
    { open: '10:00', close: '21:00' }, // Sun
    null, // Mon — closed
    { open: '11:00', close: '21:00' }, // Tue
    { open: '11:00', close: '21:00' }, // Wed
    { open: '11:00', close: '21:00' }, // Thu
    { open: '11:00', close: '22:00' }, // Fri
    { open: '10:00', close: '22:00' }, // Sat
  ] satisfies WeekHours as WeekHours,

  // Last reservation slot is this many minutes before closing.
  lastSeatingMinutes: 60,

  // PLACEHOLDER
  social: {
    facebook: 'https://facebook.com/lutongbahay',
    instagram: 'https://instagram.com/lutongbahay',
    tiktok: 'https://tiktok.com/@lutongbahay',
  },
} as const;

export const fullAddress = (() => {
  const a = restaurant.address;
  return `${a.street}, ${a.city}, ${a.region} ${a.postalCode}`;
})();

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;

/** tel: link for the phone number (digits and leading + only). */
export const telHref = `tel:${restaurant.phone.replace(/[^\d+]/g, '')}`;

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Problems in the opening hours that would silently break the site (e.g. "21.00" or a closing time
 * after midnight, which the reservation slots don't support). Checked by the test suite and in dev.
 */
export function hoursProblems(hours: readonly DayHours[] = restaurant.hours): string[] {
  const problems: string[] = [];
  if (hours.length !== 7) problems.push(`hours must have 7 entries (Sunday first), found ${hours.length}`);
  hours.forEach((h, i) => {
    if (!h) return;
    const day = DAY_NAMES[i] ?? `day ${i}`;
    if (!TIME.test(h.open)) problems.push(`${day}: open "${h.open}" is not HH:MM`);
    if (!TIME.test(h.close)) problems.push(`${day}: close "${h.close}" is not HH:MM`);
    else if (TIME.test(h.open) && h.close <= h.open) problems.push(`${day}: closes before it opens (after-midnight closing is not supported)`);
  });
  return problems;
}

if (import.meta.env.DEV) {
  for (const p of hoursProblems()) console.error(`[restaurant.ts] ${p}`);
}

export function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${hour12} ${suffix}` : `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** Groups consecutive days with identical hours, Monday-first: "Tue – Thu · 11 AM – 9 PM". */
export function hoursSummary(): { days: string; time: string }[] {
  const order = [1, 2, 3, 4, 5, 6, 0];
  const label = (h: DayHours) => (h ? `${formatTime(h.open)} – ${formatTime(h.close)}` : 'Closed');
  const groups: { start: number; end: number; time: string }[] = [];
  for (const d of order) {
    const time = label(restaurant.hours[d]);
    const last = groups[groups.length - 1];
    if (last && last.time === time) last.end = d;
    else groups.push({ start: d, end: d, time });
  }
  const short = (d: number) => DAY_NAMES[d].slice(0, 3);
  return groups.map((g) => ({
    days: g.start === g.end ? DAY_NAMES[g.start] : `${short(g.start)} – ${short(g.end)}`,
    time: g.time,
  }));
}
