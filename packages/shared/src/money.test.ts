import { describe, expect, it } from 'vitest';
import { formatMenuPrice, formatPeso, parsePeso, toPesoInput } from './money.ts';
import { changeDue, paymentProblems } from './orders.ts';
import { MENU_SEED } from './menu.ts';

describe('money', () => {
  it('formats prices', () => {
    expect(formatMenuPrice(145000)).toBe('₱1,450');
    expect(formatMenuPrice(34550)).toBe('₱345.50');
    expect(formatPeso(145000)).toBe('₱1,450.00');
    expect(toPesoInput(34505)).toBe('345.05');
  });

  it('parses what people type, exactly, without floating-point errors', () => {
    expect(parsePeso('345')).toBe(34500);
    expect(parsePeso('1,450.5')).toBe(145050);
    expect(parsePeso('₱ 0.10')).toBe(10);
    expect(parsePeso('19.99')).toBe(1999); // 19.99 * 100 in floats is 1998.9999…
    expect(parsePeso('-5')).toBeNull();
    expect(parsePeso('1.234')).toBeNull();
    expect(parsePeso('abc')).toBeNull();
    expect(parsePeso('')).toBeNull();
  });
});

describe('paymentProblems', () => {
  it('accepts payments that add up to the total, including split payments', () => {
    expect(paymentProblems(84000, [{ method: 'cash', amount: 84000, tendered: 100000 }])).toEqual([]);
    expect(
      paymentProblems(84000, [
        { method: 'cash', amount: 40000 },
        { method: 'gcash', amount: 44000, reference: '1234' },
      ]),
    ).toEqual([]);
  });

  it('refuses short, over or empty payments', () => {
    expect(paymentProblems(84000, [{ method: 'cash', amount: 80000 }])).toEqual(['The payments are less than the total.']);
    expect(paymentProblems(84000, [{ method: 'card', amount: 90000 }])).toEqual(['The payments are more than the total.']);
    expect(paymentProblems(0, [{ method: 'cash', amount: 100 }])).toContain('The order is empty.');
    expect(paymentProblems(84000, [])).toContain('Add at least one payment.');
    expect(paymentProblems(84000, [{ method: 'cash', amount: 84000.5 }])).toContain('Each payment must be more than ₱0.');
  });

  it('checks cash tendered', () => {
    expect(paymentProblems(84000, [{ method: 'cash', amount: 84000, tendered: 50000 }])).toEqual([
      'Cash tendered must be at least the amount paid.',
    ]);
    expect(paymentProblems(84000, [{ method: 'card', amount: 84000, tendered: 90000 }])).toEqual([
      'Only cash payments have an amount tendered.',
    ]);
  });

  it('computes change', () => {
    expect(changeDue([{ method: 'cash', amount: 84000, tendered: 100000 }, { method: 'gcash', amount: 100 }])).toBe(16000);
  });
});

describe('MENU_SEED', () => {
  it('has unique ids and sensible prices', () => {
    expect(new Set(MENU_SEED.map((m) => m.id)).size).toBe(MENU_SEED.length);
    for (const m of MENU_SEED) {
      expect(Number.isInteger(m.price), m.id).toBe(true);
      expect(m.price, m.id).toBeGreaterThan(0);
      expect(m.price, m.id).toBeLessThan(5000);
    }
  });
});
