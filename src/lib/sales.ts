import { cleanCode } from './referral';
export const NEW_YEAR = Date.parse('2027-01-01T00:00:00Z');
export function yearCountdown(now: number) {
  const minutes = Math.max(0, Math.floor((NEW_YEAR - now) / 60000));
  return { expired: now >= NEW_YEAR, days: Math.floor(minutes / 1440), hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
}
export function dailyPrice(raw: string, months = 3) {
  const amount = Number(raw.replace(',', '.'));
  return raw.trim() && Number.isFinite(amount) && amount > 0 ? amount / (months * 30) : null;
}
export function salesAuthSearch(ref: string | undefined, mode: 'signup' | 'login') {
  const code = cleanCode(ref);
  return { ...(code ? { ref: code } : {}), mode, from: 'sales' as const };
}
