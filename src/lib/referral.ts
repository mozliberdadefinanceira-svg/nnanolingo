/** Invite rules: personal code + link, and a list of who joined. Points are paused. */
export const REFERRAL_KEY = "nanolingo:ref";

export const cleanCode = (raw: string | null | undefined) => (raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 16);
export const inviteLink = (origin: string, code: string) => `${origin}/?ref=${encodeURIComponent(code)}`;
/** Saved codes originate from invitation links, never from manual form edits. */
export function referralFormState(fromLink: string | null | undefined, saved: string | null | undefined) {
  const code = cleanCode(fromLink) || cleanCode(saved);
  return { code, locked: Boolean(code) };
}
/** Phone accounts sign in with a derived address; show it back as a phone number. */
export function displayContact(contact: string | null, method: string) {
  if (!contact) return "";
  const phone = contact.match(/^(\d+)@telefone\.nanolingo\.app$/);
  return method === "phone" && phone ? `+${phone[1]}` : contact;
}
