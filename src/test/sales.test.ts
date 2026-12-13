import { describe, expect, it } from 'vitest';
import { dailyPrice, yearCountdown, salesAuthSearch } from '@/lib/sales';
describe('sales rules', () => {
  it('counts days hours and minutes until January 1 2027 UTC', () => {
    expect(yearCountdown(Date.parse('2026-12-31T22:30:00Z'))).toEqual({ expired: false, days: 0, hours: 1, minutes: 30 });
  });
  it('expires exactly at January 1 and stays expired', () => {
    expect(yearCountdown(Date.parse('2027-01-01T00:00:00Z')).expired).toBe(true);
    expect(yearCountdown(Date.parse('2027-02-01T00:00:00Z'))).toEqual({ expired: true, days: 0, hours: 0, minutes: 0 });
  });
  it('divides each configured three month price by 90', () => {
    expect(dailyPrice('197')).toBeCloseTo(2.18888889);
    expect(dailyPrice('19,90')).toBeCloseTo(0.22111111);
    expect(dailyPrice('')).toBeNull();
  });
  it('keeps a partner code through signup and login', () => {
    expect(salesAuthSearch('ab12-cd34','signup')).toEqual({ ref: 'AB12CD34', mode: 'signup', from: 'sales' });
    expect(salesAuthSearch('AB12CD34','login').ref).toBe('AB12CD34');
  });
});
