import { accountKey } from "./local-account";

/**
 * A closed promotion card must not come back on the next visit: the choice is kept on the device per
 * account, so only the slim top bar keeps reminding the learner.
 */
const OFFER_KEY = "nanolingo:offer-dismissed";
const PLANS_KEY = "nanolingo:plans-card-dismissed";
/** The normal-price plans card may return after this long, never sooner. */
export const PLANS_CARD_QUIET_MS = 3 * 24 * 60 * 60 * 1000;

const read = (key: string) => { try { return localStorage.getItem(accountKey(key)); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(accountKey(key), value); } catch { /* private mode: the card may reappear */ } };

/** The launch offer is identified by its deadline, so closing it silences that offer for good. */
export const offerDismissed = (expiresAt: string) => read(OFFER_KEY) === expiresAt;
export const rememberOfferDismissed = (expiresAt: string) => write(OFFER_KEY, expiresAt);

export function plansCardDue(now: Date) {
  const closedAt = Number(read(PLANS_KEY));
  return !Number.isFinite(closedAt) || closedAt <= 0 || now.getTime() - closedAt >= PLANS_CARD_QUIET_MS;
}
export const rememberPlansCardDismissed = (now: Date) => write(PLANS_KEY, String(now.getTime()));
