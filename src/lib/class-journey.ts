/** Shared policy for the class teacher; grades and limits are enforced on the server. */
export const TEACHER_PASS = 70;
export const TEACHER_DAILY_LIMIT = 2;
export const TEACHER_RETRY_MS = 120_000;
export function teacherDurationMs(n: number, retry = false) {
  if (!Number.isInteger(n) || n < 1 || n > 16) throw new Error("Classe indisponível");
  if (retry) return TEACHER_RETRY_MS;
  return (n <= 2 ? 3 : n <= 5 ? 4 : n <= 7 ? 5 : n <= 10 ? 6 : n <= 12 ? 7 : 8) * 60_000;
}
export const teacherPassed = (score: number | null) => score !== null && score >= TEACHER_PASS && score <= 100;
export const voiceExamPassed = (score: number | null) => score !== null && score >= 85 && score <= 100;