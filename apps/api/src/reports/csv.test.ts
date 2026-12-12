import { describe, expect, it } from 'vitest';
import { csvCell, csvRow } from './reports.ts';

describe('csvCell', () => {
  it('neutralises anything a spreadsheet would run as a formula', () => {
    for (const evil of ['=HYPERLINK("http://x")', '+1+1', '-1+2', '@SUM(A1)', '-cmd|x', '\t=1']) {
      expect(csvCell(evil).replace(/^"|"$/g, '').startsWith("'"), evil).toBe(true);
    }
  });

  it('leaves plain numbers, including negative refund amounts, as numbers', () => {
    expect(csvCell('-1450.00')).toBe('-1450.00');
    expect(csvCell('345.00')).toBe('345.00');
    expect(csvCell(-2)).toBe('-2');
  });

  it('quotes commas, quotes and line breaks', () => {
    expect(csvRow(['a,b', 'say "hi"', 'two\nlines', null, undefined])).toBe('"a,b","say ""hi""","two\nlines",,');
  });
});
