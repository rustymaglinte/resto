import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  canTransition,
  CODE_ALPHABET,
  EMPTY,
  formatCode,
  formatDateLong,
  normalizeCode,
  restaurantNow,
  slotsFor,
  hasStarted,
  STATUSES,
  TRANSITIONS,
  transitionProblem,
  validate,
  type Form,
} from './reservation.ts';

// Fixed clock: Friday 2026-12-11, 12:00 UTC = 20:00 in Manila (UTC+8).
const FRIDAY_8PM_MANILA = new Date('2026-12-11T12:00:00Z');

const valid = (over: Partial<Form> = {}): Form => ({
  ...EMPTY,
  name: 'Juan Dela Cruz',
  email: 'juan@example.com',
  phone: '0917 123 4567',
  date: '2026-12-18', // next Friday
  time: '19:00',
  guests: '4',
  ...over,
});

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(FRIDAY_8PM_MANILA);
});
afterEach(() => vi.useRealTimers());

describe('restaurantNow', () => {
  it('uses Manila time, not the visitor clock', () => {
    expect(restaurantNow()).toEqual({ date: '2026-12-11', minutes: 20 * 60 });
  });

  it('rolls over to the next Manila day while it is still yesterday in UTC', () => {
    vi.setSystemTime(new Date('2026-12-11T17:30:00Z')); // 01:30 Saturday in Manila
    expect(restaurantNow().date).toBe('2026-12-12');
  });
});

describe('slotsFor', () => {
  it('has no slots on a closed day (Monday)', () => {
    expect(slotsFor('2026-12-14')).toEqual([]);
  });

  it('offers 30-minute slots from opening until one hour before closing', () => {
    const slots = slotsFor('2026-12-18'); // Friday 11:00–22:00
    expect(slots[0]).toBe('11:00');
    expect(slots.at(-1)).toBe('21:00');
    expect(slots).toHaveLength(21);
  });

  it('only offers future slots today, with a one-hour buffer', () => {
    // 20:00 now + 1h buffer → 21:00 is the only slot left before last seating
    expect(slotsFor('2026-12-11')).toEqual(['21:00']);
  });
});

describe('validate', () => {
  it('accepts a complete booking', () => {
    expect(validate(valid())).toEqual({});
  });

  it('flags missing contact details (email is optional)', () => {
    const e = validate({ ...EMPTY, date: '2026-12-18', time: '19:00' });
    expect(Object.keys(e).sort()).toEqual(['name', 'phone']);
    expect(validate(valid({ email: '' }))).toEqual({});
    expect(validate(valid({ email: 'not-an-email' })).email).toBeDefined();
  });

  it('rejects impossible dates and times that are not slots', () => {
    expect(validate(valid({ date: '2026-02-30' })).date).toMatch(/valid date/);
    expect(validate(valid({ date: 'tomorrow' })).date).toMatch(/valid date/);
    expect(validate(valid({ time: '19:15' })).time).toMatch(/no longer available/);
    expect(validate(valid({ time: '23:00' })).time).toBeDefined();
  });

  it('caps field lengths and only accepts listed occasions (the server relies on this)', () => {
    expect(validate(valid({ name: 'x'.repeat(101) })).name).toBeDefined();
    expect(validate(valid({ phone: '0917 123 4567'.padEnd(31, '0') })).phone).toBeDefined();
    expect(validate(valid({ notes: 'x'.repeat(501) })).notes).toBeDefined();
    expect(validate(valid({ occasion: 'Wedding <script>' })).occasion).toBeDefined();
    expect(validate(valid({ occasion: 'Birthday' }))).toEqual({});
  });

  it('rejects past dates, closed days and dates beyond 90 days', () => {
    expect(validate(valid({ date: '2026-12-10' })).date).toMatch(/today onwards/);
    expect(validate(valid({ date: '2026-12-14' })).date).toMatch(/closed/);
    expect(validate(valid({ date: '2027-06-01' })).date).toMatch(/90 days/);
  });

  it('rejects a slot that has expired while the form was open', () => {
    expect(validate(valid({ date: '2026-12-11', time: '19:30' })).time).toMatch(/no longer available/);
  });

  it('limits party size to 1–20 whole guests', () => {
    expect(validate(valid({ guests: '0' })).guests).toBeDefined();
    expect(validate(valid({ guests: '21' })).guests).toBeDefined();
    expect(validate(valid({ guests: '2.5' })).guests).toBeDefined();
  });
});

describe('formatDateLong', () => {
  it('spells out the date', () => {
    expect(formatDateLong('2026-12-18')).toBe('Friday, December 18, 2026');
  });
});

describe('status transitions', () => {
  it('only allows moving forward from pending and confirmed', () => {
    expect(canTransition('pending', 'confirmed')).toBe(true);
    expect(canTransition('pending', 'completed')).toBe(false);
    expect(canTransition('confirmed', 'no_show')).toBe(true);
    expect(canTransition('confirmed', 'pending')).toBe(false);
  });

  it('treats declined, cancelled, completed and no-show as final', () => {
    for (const s of ['declined', 'cancelled', 'completed', 'no_show'] as const) expect(TRANSITIONS[s]).toEqual([]);
    for (const s of STATUSES) expect(TRANSITIONS[s]).not.toContain('pending');
  });
});

describe('completed / no-show only once the booking time has come', () => {
  // The clock is fixed at Friday 2026-12-11, 20:00 Manila.
  it('knows whether a booking has started', () => {
    expect(hasStarted('2026-12-11', '19:30')).toBe(true);
    expect(hasStarted('2026-12-11', '20:00')).toBe(true);
    expect(hasStarted('2026-12-11', '21:00')).toBe(false);
    expect(hasStarted('2026-12-10', '21:00')).toBe(true);
    expect(hasStarted('2026-12-18', '11:00')).toBe(false);
  });

  it('refuses completed and no-show for a future booking, but allows cancelling it', () => {
    const future = { status: 'confirmed' as const, date: '2026-12-18', time: '19:00' };
    expect(transitionProblem(future, 'no_show')).toMatch(/hasn't started yet/);
    expect(transitionProblem(future, 'completed')).toMatch(/hasn't started yet/);
    expect(transitionProblem(future, 'cancelled')).toBeNull();
    const tonight = { status: 'confirmed' as const, date: '2026-12-11', time: '19:00' };
    expect(transitionProblem(tonight, 'no_show')).toBeNull();
    expect(transitionProblem({ ...tonight, status: 'pending' }, 'completed')).toMatch(/can't be marked completed/);
  });
});

describe('reference codes', () => {
  it('accepts codes typed loosely and rejects anything else', () => {
    expect(normalizeCode('k7q9-x3mp')).toBe('K7Q9X3MP');
    expect(normalizeCode(' K7Q9 X3MP ')).toBe('K7Q9X3MP');
    expect(normalizeCode('K7Q9X3M')).toBeNull(); // too short
    expect(normalizeCode('K7Q9X3M0')).toBeNull(); // 0 is not in the alphabet
    expect(normalizeCode("'; drop table--")).toBeNull();
  });

  it('formats for display', () => {
    expect(formatCode('K7Q9X3MP')).toBe('K7Q9-X3MP');
  });

  it('uses no look-alike characters', () => {
    for (const ch of 'IL01O') expect(CODE_ALPHABET).not.toContain(ch);
  });
});
