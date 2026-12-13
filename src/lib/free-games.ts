import { normalize, phoneticKey } from "./speech";
import { accountKey } from "./local-account";

const KEY = "nanolingo:free-games:v1";
export type FreeGameState = {
  readingUnlocked: number;
  readingCompleted: string[];
  readingScores: Record<string, number>;
  dictationIndex: number;
  wordDifficulty: Record<string, number>;
};
export const FREE_GAME_DEFAULT: FreeGameState = { readingUnlocked: 1, readingCompleted: [], readingScores: {}, dictationIndex: 0, wordDifficulty: {} };

export function readFreeGameState(): FreeGameState {
  try {
    const value = JSON.parse(localStorage.getItem(accountKey(KEY)) || "{}") as Partial<FreeGameState>;
    return {
      readingUnlocked: Math.max(1, Math.min(10, value.readingUnlocked ?? 1)),
      readingCompleted: Array.isArray(value.readingCompleted) ? value.readingCompleted.filter((x): x is string => typeof x === "string") : [],
      readingScores: value.readingScores && typeof value.readingScores === "object" ? value.readingScores : {},
      dictationIndex: Math.max(0, value.dictationIndex ?? 0),
      wordDifficulty: value.wordDifficulty && typeof value.wordDifficulty === "object" ? value.wordDifficulty : {},
    };
  } catch { return FREE_GAME_DEFAULT; }
}
export function writeFreeGameState(state: FreeGameState) {
  localStorage.setItem(accountKey(KEY), JSON.stringify(state));
}

/** Offline reading estimate: expected words matched by spelling or Portuguese-speaker phonetics. */
export function readingScore(heard: string, expected: string): number {
  const wanted = normalize(expected).split(" ").filter(Boolean);
  const said = normalize(heard).split(" ").filter(Boolean);
  if (!wanted.length || !said.length) return 1;
  const remaining = [...said];
  let matched = 0;
  for (const word of wanted) {
    const index = remaining.findIndex((candidate) => candidate === word || phoneticKey(candidate) === phoneticKey(word));
    if (index >= 0) { matched += 1; remaining.splice(index, 1); }
  }
  const coverage = matched / wanted.length;
  const precision = matched / said.length;
  return Math.max(1, Math.min(10, Math.round((coverage * 0.8 + precision * 0.2) * 10)));
}
export const readingPassed = (score: number) => score >= 7;

/** Meaning checks tolerate natural wording while requiring most content words. */
export function meaningScore(answer: string, accepted: string[]): number {
  const given = new Set(normalize(answer).split(" ").filter((word) => word.length > 2));
  if (!given.size) return 0;
  let best = 0;
  for (const meaning of accepted) {
    const wanted = [...new Set(normalize(meaning).split(" ").filter((word) => word.length > 2))];
    if (!wanted.length) continue;
    const matched = wanted.filter((word) => given.has(word) || [...given].some((candidate) => phoneticKey(candidate) === phoneticKey(word))).length;
    best = Math.max(best, matched / wanted.length);
  }
  return best;
}
export const meaningPassed = (answer: string, accepted: string[]) => meaningScore(answer, accepted) >= 0.55;

export function completeReading(state: FreeGameState, id: string, level: number, score: number): FreeGameState {
  const completed = state.readingCompleted.includes(id) ? state.readingCompleted : [...state.readingCompleted, id];
  return {
    ...state,
    readingCompleted: completed,
    readingScores: { ...state.readingScores, [id]: Math.max(score, state.readingScores[id] ?? 0) },
    readingUnlocked: Math.max(state.readingUnlocked, Math.min(10, level + 1)),
  };
}
