import { DEFENSE_PASS, DEFENSE_WAIT_MS } from "./certification";

/** Level exams close a CEFR block: the number is the class whose end holds the exam. */
export const LEVEL_EXAMS = {
  12: { level: 12, label: "B1", classes: [8, 9, 10, 11, 12], next: 13 },
  16: { level: 16, label: "B2", classes: [13, 14, 15, 16], next: 17 },
} as const;
export type ExamLevel = keyof typeof LEVEL_EXAMS;
export const isExamLevel = (n: number): n is ExamLevel => n === 12 || n === 16;

export const EXAM_PARTS = ["listening", "reading", "writing", "mediation"] as const;
export type ExamPart = (typeof EXAM_PARTS)[number];
export const PART_LABELS: Record<ExamPart, string> = {
  listening: "Escuta",
  reading: "Leitura",
  writing: "Escrita",
  mediation: "Mediação",
};
/** Free answers corrected by paid AI; listening and reading are corrected by the app. */
export const AI_PARTS: readonly ExamPart[] = ["writing", "mediation"];

export const PART_PASS = 80;
export const OVERALL_PASS = 85;
export const LEVEL_DEFENSE_PASS = DEFENSE_PASS;
export const RETRY_WAIT_MS = DEFENSE_WAIT_MS;
export const AI_DAILY_LIMIT = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Class that stays locked until the defense of the given level is approved. */
export const requiredDefense = (classNumber: number): number | null =>
  classNumber === 2 ? 1 : classNumber === 13 ? 12 : classNumber === 17 ? 16 : null;

export type ExamAttempt = {
  part: ExamPart;
  /** A failed correction has no grade, but its paid call remains counted. */
  score: number | null;
  feedback: string;
  topics: string[];
  createdAt: string;
  finishedAt: string;
};
export type PartState = {
  best: number | null;
  passed: boolean;
  /** The student may sit this part now. */
  open: boolean;
  /** Set while the two-hour wait after an attempt is running. */
  retryAt: string | null;
  /** Remaining attempts today for AI-corrected parts; null where there is no limit. */
  attemptsLeft: number | null;
  feedback: string;
  topics: string[];
};
export type ExamSummary = {
  parts: Record<ExamPart, PartState>;
  overall: number | null;
  passed: boolean;
};

/** Share of right answers, as a whole percentage. Unanswered questions are wrong. */
export function gradeChoices(key: readonly string[], answers: readonly unknown[]) {
  if (key.length === 0) return 0;
  const right = key.filter((answer, i) => answers[i] === answer).length;
  return Math.round((right / key.length) * 100);
}

export const averageScore = (scores: readonly number[]) =>
  scores.length ? scores.reduce((sum, s) => sum + s, 0) / scores.length : 0;

/** 80% in each of the four parts and 85% overall. */
export function examPassed(best: Partial<Record<ExamPart, number | null>>) {
  const scores = EXAM_PARTS.map((part) => best[part]);
  if (!scores.every((s): s is number => typeof s === "number" && s >= PART_PASS)) return false;
  return averageScore(scores) >= OVERALL_PASS;
}

/** Mirrors `begin_level_exam_part` in the database, which is the rule that is enforced. */
export function examSummary(attempts: readonly ExamAttempt[], now = Date.now()): ExamSummary {
  const best = {} as Record<ExamPart, number | null>;
  for (const part of EXAM_PARTS) {
    const scores = attempts.filter((a) => a.part === part).flatMap((a) => a.score === null ? [] : [a.score]);
    best[part] = scores.length ? Math.max(...scores) : null;
  }
  const passed = examPassed(best);
  const allStrong = EXAM_PARTS.every((part) => (best[part] ?? 0) >= PART_PASS);
  const parts = {} as Record<ExamPart, PartState>;
  for (const part of EXAM_PARTS) {
    const own = attempts
      .filter((a) => a.part === part)
      .sort((a, b) => Date.parse(b.finishedAt) - Date.parse(a.finishedAt));
    const latest = own[0];
    const score = best[part];
    // A part between 80% and 85% reopens only to raise the overall grade once nothing is failed.
    const settled = score !== null && (score >= OVERALL_PASS || (score >= PART_PASS && !allStrong));
    const waitUntil = latest ? Date.parse(latest.finishedAt) + RETRY_WAIT_MS : 0;
    const attemptsLeft = AI_PARTS.includes(part)
      ? Math.max(0, AI_DAILY_LIMIT - own.filter((a) => Date.parse(a.createdAt) > now - DAY_MS).length)
      : null;
    const waiting = !passed && !settled && waitUntil > now;
    parts[part] = {
      best: score,
      passed: score !== null && score >= PART_PASS,
      open: !passed && !settled && !waiting && attemptsLeft !== 0,
      retryAt: waiting ? new Date(waitUntil).toISOString() : null,
      attemptsLeft,
      feedback: latest?.feedback ?? "",
      topics: latest?.topics ?? [],
    };
  }
  const scores = EXAM_PARTS.map((part) => best[part]);
  const overall = scores.every((s): s is number => s !== null)
    ? averageScore(scores)
    : null;
  return { parts, overall, passed };
}

/** The defense is graded in points; 90% of the points approve it. */
export const defensePassed = (points: number, max: number) =>
  max > 0 && points >= 0 && points <= max && points / max >= LEVEL_DEFENSE_PASS;

export const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
