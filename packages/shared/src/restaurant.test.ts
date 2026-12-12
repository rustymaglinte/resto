import { describe, expect, it } from 'vitest';
import { hoursProblems } from './restaurant.ts';

describe('opening hours', () => {
  it('are well-formed', () => {
    expect(hoursProblems()).toEqual([]);
  });

  it('catches typos the site would otherwise ignore', () => {
    const ok = { open: '11:00', close: '21:00' };
    expect(hoursProblems([ok, null, ok, ok, ok, ok, { open: '11:00', close: '21.00' }])).toHaveLength(1);
    expect(hoursProblems([ok, null, ok, ok, ok, ok, { open: '18:00', close: '01:00' }])[0]).toMatch(/after-midnight/);
    expect(hoursProblems([ok, ok])[0]).toMatch(/7 entries/);
  });
});
