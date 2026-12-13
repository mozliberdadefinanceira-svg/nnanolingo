import { LEVELS, type Word } from "./content";

/** Spoken interview limits: closing starts at 3m20s, the call always ends by 4 minutes. */
export const PLACEMENT_INTERVIEW_MS = 4 * 60 * 1000;
export const PLACEMENT_WRAP_MS = 200 * 1000;
/** Placement never starts beyond B2: C1 and C2 are still being prepared. */
export const PLACEMENT_MAX_CLASS = 16;

export const PLACEMENT_CLASS_GUIDE = LEVELS.filter((l) => l.n <= PLACEMENT_MAX_CLASS)
  .map((l) => `${l.n}: ${l.stage} — ${l.goal}`)
  .join(" | ");

/** Profile level stored after placement: "c<N>" starts the learner at Class N. */
export const placedLevel = (n: number) => `c${Math.min(PLACEMENT_MAX_CLASS, Math.max(1, Math.round(n)))}`;
export const placedClass = (level?: string): number | null => {
  const m = /^c(\d{1,2})$/.exec(level ?? "");
  return m ? Number(m[1]) : null;
};

/** Adaptive placement test (no AI): two questions per class, a third breaks a tie. */
export type PlacementAnswer = { level: number; ok: boolean };
export type PlacementState = { start: number; answers: PlacementAnswer[] };
export const PLACEMENT_MAX_QUESTIONS = 30;

function verdicts(answers: PlacementAnswer[]) {
  const passed = new Set<number>(), failed = new Set<number>();
  const by = new Map<number, boolean[]>();
  for (const a of answers) by.set(a.level, [...(by.get(a.level) ?? []), a.ok]);
  for (const [level, list] of by) {
    const right = list.filter(Boolean).length, wrong = list.length - right;
    if (right >= 2) passed.add(level);
    else if (wrong >= 2) failed.add(level);
  }
  return { passed, failed };
}

/** Next class to ask about, or the class where the learner should start. */
export function placementStep(state: PlacementState): { done: false; level: number } | { done: true; result: number } {
  const { passed, failed } = verdicts(state.answers);
  const pending = state.answers.at(-1);
  if (pending && !passed.has(pending.level) && !failed.has(pending.level)) return { done: false, level: pending.level };
  const highestPassed = Math.max(0, ...passed);
  if (state.answers.length >= PLACEMENT_MAX_QUESTIONS) return { done: true, result: Math.min(PLACEMENT_MAX_CLASS, highestPassed + 1, ...failed) };
  if (failed.size) {
    const lowest = Math.min(...failed);
    if (lowest === 1 || passed.has(lowest - 1)) return { done: true, result: lowest };
    return { done: false, level: lowest - 1 };
  }
  if (highestPassed >= PLACEMENT_MAX_CLASS) return { done: true, result: PLACEMENT_MAX_CLASS };
  if (!highestPassed) return { done: false, level: state.start };
  return { done: false, level: Math.min(PLACEMENT_MAX_CLASS, highestPassed + 2) };
}

/** Phrases (more than one word) test real understanding; Class 1 also allows single words. */
export function placementPool(level: number): Word[] {
  const words = LEVELS.find((l) => l.n === level)?.topics.flatMap((t) => t.words) ?? [];
  const phrases = words.filter((w) => w.en.trim().split(/\s+/).length > 1);
  return phrases.length >= 4 ? phrases : words;
}

export type PlacementQuestion = { level: number; word: Word; options: string[]; answer: string; mode: "read" | "listen" };
export function placementQuestion(level: number, asked: string[], label: (w: Word) => string = (w) => w.pt, random = Math.random): PlacementQuestion | null {
  const pool = placementPool(level);
  const fresh = pool.filter((w) => !asked.includes(w.id));
  const word = (fresh.length ? fresh : pool)[Math.floor(random() * (fresh.length || pool.length))];
  if (!word) return null;
  const answer = label(word);
  const others = [...new Set(pool.map(label).filter((pt) => pt !== answer))].sort(() => random() - 0.5).slice(0, 3);
  const options = [...others, answer].sort(() => random() - 0.5);
  return { level, word, options, answer, mode: random() > 0.5 ? "listen" : "read" };
}
