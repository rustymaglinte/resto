import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildMailto, EMPTY, restaurantNow, slotsFor, validate, type Form } from './reservation.ts';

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

  it('flags missing contact details', () => {
    const e = validate({ ...EMPTY, date: '2026-12-18', time: '19:00' });
    expect(Object.keys(e).sort()).toEqual(['email', 'name', 'phone']);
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

describe('buildMailto', () => {
  it('addresses the restaurant and encodes subject and body', () => {
    const href = buildMailto(valid({ notes: 'Window seat & a high chair?' }));
    const [to, query] = href.split('?');
    expect(to).toBe('mailto:hello@lutongbahay.com');
    const params = new URLSearchParams(query);
    expect(params.get('subject')).toBe('Table reservation: 4 guests, Friday, December 18, 2026 at 7 PM');
    expect(params.get('body')).toContain('Notes:\nWindow seat & a high chair?');
  });

  it('normalises the guest count', () => {
    const subject = new URLSearchParams(buildMailto(valid({ guests: '1e1' })).split('?')[1]).get('subject');
    expect(subject).toMatch(/^Table reservation: 10 guests/);
  });
});
