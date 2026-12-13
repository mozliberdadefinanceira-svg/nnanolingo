/** Completion, not a partial score, decides every gate. */
export type RoundResult = { correct: number; total: number; answered: number };
export const EXERCISE_PASS = 0.85;
export const DEFENSE_PASS = 0.9;
export const DEFENSE_WAIT_MS = 2 * 60 * 60 * 1000;
export function roundPassed(r: RoundResult, threshold = EXERCISE_PASS) {
  return (
    Number.isInteger(r.total) &&
    r.total > 0 &&
    Number.isInteger(r.correct) &&
    r.correct >= 0 &&
    r.correct <= r.total &&
    r.answered === r.total &&
    r.correct / r.total >= threshold
  );
}
export function topicExamPassed(result: { correct: number; total: number }) {
  return roundPassed({ ...result, answered: result.total }, EXERCISE_PASS);
}
export function defenseAvailable(lastFailure: string | null, now = Date.now()) {
  return !lastFailure || now >= Date.parse(lastFailure) + DEFENSE_WAIT_MS;
}
export const certificationKey = (level: number, part: string | number) => `${level}-${part}`;

export const EXAM_REPLAYS = 1;
