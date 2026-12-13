/** Pure rules for AI receipt pre-approval (shared by server code and tests). */
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z\s]/g, " ").trim();
export const firstName = (s: string) => norm(s).split(/\s+/)[0] ?? "";
/** "1.500,00", "1500 MT", "R$ 29,90" → number. */
export function parseMoney(raw: string): number | null {
  let t = raw.replace(/[^\d.,]/g, "");
  if (!t) return null;
  const lastSep = Math.max(t.lastIndexOf(","), t.lastIndexOf("."));
  if (lastSep >= 0 && t.length - lastSep - 1 === 2) t = t.slice(0, lastSep).replace(/[.,]/g, "") + "." + t.slice(lastSep + 1);
  else t = t.replace(/[.,]/g, "");
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
/** Only the payer's first name must match the student's first name; the amount must match the plan. */
export function receiptMatches(studentName: string, payerName: string, paid: string, expected: string) {
  const a = firstName(studentName), b = firstName(payerName);
  const p = parseMoney(paid), e = parseMoney(expected);
  const nameOk = a.length > 1 && a === b;
  const amountOk = p !== null && e !== null && e > 0 && Math.abs(p - e) < 0.5;
  return { ok: nameOk && amountOk, nameOk, amountOk };
}
