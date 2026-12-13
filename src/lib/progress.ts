import { requiredDefense } from "./level-exam";
import { comingSoon } from "./level-bands";
import { useSyncExternalStore } from "react";
import { type Locale, type Word, LEVELS, levelWords, ALL_WORDS } from "./content";
import { roundPassed, type RoundResult } from "./certification";
import type { RewardCollection } from "./rewards";
import { accountKey, subscribeAccount } from "./local-account";
import { startLevelNumber, startTopicId, topicPosition } from "./plans";
import type { PassageBank } from "./passage/progress";
import type { SkillWorkEntry } from "./skills/shared";

export type WordStat = { correct: number; wrong: number; streak: number; status: "green" | "yellow" | "red"; box?: number; due?: string };

/** Spaced repetition: days until the next review for each Leitner box (box 0 = due today). */
export const SR_INTERVALS = [0, 1, 3, 7, 14, 30];
export const addDays = (day: string, n: number) => new Date(Date.parse(day + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10);
export type Progress = {
  recoverySources?: string[];
  recoveryItems?: Record<string, import("./practice-recovery").RecoveryItem>;
  locale: Locale; xp: number; streakDays: number; lastDay: string | null;
  words: Record<string, WordStat>; topicsDone: string[]; examsPassed: number[];
  /** Account-synced completion dates power the two-topic daily goal without changing lesson unlocks. */
  topicDays?: Record<string, string[]>;
  feverHigh?: number;
  matchHigh?: number;
  focus?: string[];
  checkpoints?: string[];
  exerciseResults?: Record<string, RoundResult>;
  examPhases?: Record<string, RoundResult>;
  defensesPassed?: number[];
  dialogs?: string[];
  spoken?: { day: string; seconds: number };
  onboarded?: boolean;
  casualHigh?: number;
  gamePlayedAt?: string;
  missionPlayedAt?: string;
  mentorNote?: string;
  mentorVoice?: boolean;
  streakCelebrated?: number;
  guidanceVoice?: boolean;
  /** Speaking pace for all audio: calm is slower. */
  speechPace?: "calm" | "normal";
  /** "Não posso falar agora": exercises use tap choices instead of the microphone. */
  noMic?: boolean;
  guidesSeen?: string[];
  /** Day the NanoLingo greeting was last shown. */
  greetedDay?: string;
  rewards?: RewardCollection;
  /** Class 1 quiz misses carried into later themes until answered correctly. */
  classOneCarry?: string[];
  /** Drafts and feedback from curriculum skill tracks, merged by each activity's latest edit. */
  skillWork?: Record<string, SkillWorkEntry>;
  /** Observed passage-word contexts, synced per learner without affecting grades. */
  passageBank?: PassageBank;
  profile?: { reason: string; dailyMinutes: number; level: string; placedAt?: string; placedBy?: "test" | "interview" };
  /** Last failed "advance" exam per class (ISO time); a new try opens 24 hours later. */
  advanceFailedAt?: Record<string, string>;
};

const KEY = "nanolingo:v1";
export const DEFAULT: Progress = { locale: "mz", xp: 0, streakDays: 0, lastDay: null, words: {}, topicsDone: [], examsPassed: [] };
let cache: Progress | null = null;
const subs = new Set<() => void>();
subscribeAccount(() => { cache = null; subs.forEach((s) => s()); });

function read(): Progress {
  if (cache) return cache;
  try { cache = { ...DEFAULT, ...JSON.parse(localStorage.getItem(accountKey(KEY)) || "{}") }; } catch { cache = DEFAULT; }
  return cache ?? DEFAULT;
}
export function update(fn: (p: Progress) => Progress) {
  cache = fn(read());
  localStorage.setItem(accountKey(KEY), JSON.stringify(cache));
  subs.forEach((s) => s());
}
export const subscribeProgress = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
export const replaceProgress = (p: Progress) => update(() => p);
export function useProgress() {
  return useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, read, () => DEFAULT);
}

export const today = () => new Date().toISOString().slice(0, 10);

/** Pure rule: how a single answer changes a word's mastery. */
export function applyAnswer(s: WordStat | undefined, ok: boolean, helped: boolean, day = today()): WordStat {
  const cur = s ?? { correct: 0, wrong: 0, streak: 0, status: "yellow" as const };
  if (!ok) return { ...cur, wrong: cur.wrong + 1, streak: 0, status: "red", box: 0, due: day };
  const streak = helped ? 0 : cur.streak + 1;
  // A helped answer keeps the box and comes back tomorrow; a clean one moves up a box.
  const box = helped ? Math.max(cur.box ?? 0, 1) : Math.min((cur.box ?? 0) + 1, SR_INTERVALS.length - 1);
  return { ...cur, correct: cur.correct + 1, streak, status: streak >= 2 ? "green" : "yellow", box, due: addDays(day, helped ? 1 : SR_INTERVALS[box]!) };
}

export function recordAnswer(id: string, ok: boolean, helped = false) {
  update((p) => {
    const d = today();
    let { streakDays, lastDay } = p;
    if (lastDay !== d) {
      const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      streakDays = lastDay === y ? streakDays + 1 : 1; lastDay = d;
    }
    return { ...p, streakDays, lastDay, xp: p.xp + (ok ? (helped ? 5 : 10) : 0),
      words: { ...p.words, [id]: applyAnswer(p.words[id], ok, helped) } };
  });
}

export const statusOf = (p: Progress, id: string) => p.words[id]?.status;

/** Vocabulary already met, supplemented only by the chosen starting lesson while the learner is new. */
export function learnedWords(p: Pick<Progress, "words" | "topicsDone"> & Partial<Pick<Progress, "profile">>): Word[] {
  const startId = startTopicId(p.profile?.level);
  const first = LEVELS.flatMap(l => l.topics).find(t => t.id === startId)?.words ?? [];
  if (startLevelNumber(p.profile?.level) > 1 && !p.topicsDone.some(id => topicPosition(id) >= topicPosition(startId))) return first;
  const done = new Set(p.topicsDone);
  const ids = new Set(LEVELS.flatMap((l) => l.topics.filter((t) => done.has(t.id)).flatMap((t) => t.words.map((w) => w.id))));
  const learned = ALL_WORDS.filter((w) => ids.has(w.id) || p.words[w.id] !== undefined);
  if (learned.length >= 4) return learned;
  return [...learned, ...first.filter((w) => !learned.some((x) => x.id === w.id))];
}

/** Stable daily practice from the selected class, even before completing a lesson. */
export function dailyLearningWords(p: Progress, day = today()): Word[] {
  const pool = learnedWords(p);
  const seed = [...day].reduce((n, c) => n + c.charCodeAt(0), 0);
  return pool.length ? [pool[seed % pool.length], pool[(seed + 1) % pool.length]].filter((w): w is Word => !!w) : [];
}

/** Daily exercises contain only curriculum words already met or from completed themes; there is no starter fallback. */
export function learnedExerciseWords(p: Progress): Word[] {
  const known = new Set(Object.keys(p.words));
  const done = new Set(p.topicsDone);
  for (const level of LEVELS) for (const topic of level.topics) if (done.has(topic.id)) for (const word of topic.words) known.add(word.id);
  return ALL_WORDS.filter((word) => known.has(word.id));
}
export function dailyExerciseWords(p: Progress, day = today(), count = 6): Word[] {
  const pool = learnedExerciseWords(p);
  if (!pool.length) return [];
  const seed = [...day].reduce((n, c) => n + c.charCodeAt(0), 0);
  return Array.from({ length: Math.min(count, pool.length) }, (_, i) => pool[(seed + i) % pool.length]!).filter(Boolean);
}
export function learnedSentences(p: Progress) {
  const done = new Set([...p.topicsDone, startTopicId(p.profile?.level)]);
  return LEVELS.flatMap(l => l.topics.filter(t => done.has(t.id)).flatMap(t => [...(t.combos ?? []).map(w => w.en), ...t.words.filter(w => w.en.trim().split(/\s+/).length > 1).map(w => w.en)]));
}

/** The chosen class opens immediately; later classes still require the previous exam. */
export const levelUnlocked = (p: Progress, n: number) => {
  const start = startLevelNumber(p.profile?.level);
  // Classes 2, 13 and 17 open only with the approved oral defense of the block before them.
  const defense = requiredDefense(n);
  if (comingSoon(n)) return false;
  // A placement start opens its own class; reaching 13 or 17 otherwise needs the block's defense.
  if ((n === 13 || n === 17) && n !== start) return (p.defensesPassed ?? []).includes(n - 1);
  return n === start || (n > start && (defense !== null ? (p.defensesPassed ?? []).includes(defense) : p.examsPassed.includes(n - 1)));
};
/** Earlier classes are available for lesson consultation, without completing their exams. */
export const levelAccessible = (p: Progress, n: number) =>
  comingSoon(n) ? false : n === 13 || n === 17 ? levelUnlocked(p, n) : n <= startLevelNumber(p.profile?.level) || levelUnlocked(p, n);
export const levelMastery = (p: Progress, n: number) => {
  const ws = levelWords(n);
  return ws.length ? ws.filter((w) => statusOf(p, w.id) === "green").length / ws.length : 0;
};
export const topicUnlocked = (p: Progress, topicId: string) => {
  const lvl = LEVELS.find((l) => l.topics.some((t) => t.id === topicId));
  if (!lvl || comingSoon(lvl.n)) return false;
  if (topicPosition(topicId) <= topicPosition(startTopicId(p.profile?.level))) return true;
  if (!levelUnlocked(p, lvl.n)) return false;
  const i = lvl.topics.findIndex((t) => t.id === topicId);
  const previous = lvl.topics[i - 1];
  if (lvl.n <= 16 && i >= Math.ceil(lvl.topics.length / 2) && !checkpointDone(p, lvl.n, "meio")) return false;
  return i === 0 || (!!previous && p.topicsDone.includes(previous.id));
};
/** The main button follows the chosen start, not earlier lessons left open for consultation. */
export const nextLearningTopic = (p: Progress) => LEVELS.flatMap(l => l.topics).find(t =>
  topicPosition(t.id) >= topicPosition(startTopicId(p.profile?.level)) && topicUnlocked(p, t.id) && !p.topicsDone.includes(t.id)
);
export const PASS_RATE = 0.8;

/** A confirmation round unlocks the next topic only with no misses, help or second tries. */
export const confirmationPassed = (r: { correct: number; total: number; struggledIds: string[] }) =>
  r.total > 0 && r.correct === r.total && r.struggledIds.length === 0;

/** Soft review: hesitant words go to the red queue without blocking the next topic. */
export function scheduleReview(ids: string[]) {
  if (!ids.length) return;
  update((p) => {
    const words = { ...p.words };
    for (const id of ids) words[id] = { ...(words[id] ?? { correct: 0, wrong: 0, streak: 0 }), streak: 0, status: "red", box: 0, due: today() };
    return { ...p, words };
  });
}
/** Review queue: red words first, then any word whose spaced-repetition date has arrived (oldest first). */
export const reviewIds = (p: Progress, day = today()) => Object.entries(p.words)
  .filter(([, s]) => s.status === "red" || (!!s.due && s.due <= day))
  .sort(([, a], [, b]) => (a.status === "red" ? 0 : 1) - (b.status === "red" ? 0 : 1) || (b.wrong - a.wrong) || (a.due ?? "").localeCompare(b.due ?? ""))
  .map(([id]) => id);

/** Pure rule: tapping the focus marker adds the id, tapping again removes it. */
export const toggleId = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
export const isFocused = (p: Progress, id: string) => (p.focus ?? []).includes(id);
export const toggleFocus = (id: string) => update((p) => ({ ...p, focus: toggleId(p.focus ?? [], id) }));

/** Two assessments per class: "meio" opens after the first half of topics, "final" after all topics. */
export type Checkpoint = "meio" | "final";
export const checkpointTopics = (n: number, part: Checkpoint) => {
  const topics = LEVELS.find((l) => l.n === n)?.topics ?? [];
  return part === "meio" ? topics.slice(0, Math.ceil(topics.length / 2)) : topics;
};
export const checkpointUnlocked = (p: Progress, n: number, part: Checkpoint) =>
  levelUnlocked(p, n) && checkpointTopics(n, part).every((t) => p.topicsDone.includes(t.id));
export const checkpointDone = (p: Progress, n: number, part: Checkpoint) => { if (n > 16) return (p.checkpoints ?? []).includes(`${n}-${part}`); const r = p.exerciseResults?.[`${n}-${part}`]; return !!r && roundPassed(r); };
export const markCheckpoint = (n: number, part: Checkpoint, result: RoundResult) => {
  if (n > 16) { update(p => ({...p, xp:p.xp+30, checkpoints:[...new Set([...(p.checkpoints ?? []),`${n}-${part}`])]})); return; }
  if (!roundPassed(result)) return;
  update(p => ({ ...p, xp: p.xp + (checkpointDone(p,n,part) ? 0 : 30), exerciseResults: { ...p.exerciseResults, [`${n}-${part}`]: result } }));
};
export const examPhaseDone = (p: Progress,n:number,phase:number) => { const r=p.examPhases?.[`${n}-${phase}`];return !!r && roundPassed(r); };
export const examDone = (p: Progress,n:number) => [1,2,3].every(phase=>examPhaseDone(p,n,phase));
export const markExamPhase = (n:number,phase:number,result:RoundResult) => { if(roundPassed(result)) update(p=>{ const q={...p,examPhases:{...p.examPhases,[`${n}-${phase}`]:result}}; return n>1&&n<=16&&n!==12&&n!==16&&examDone(q,n) ? {...q,examsPassed:[...new Set([...q.examsPassed,n])]} : q; }); };

export const readProgress = () => read();

/** Finishing a roleplay scenario awards its XP and records it as completed once. */
export const finishDialog = (id: string, xp: number) =>
  update((p) => ({ ...p, xp: p.xp + xp, dialogs: toggleId((p.dialogs ?? []).filter((d) => d !== id), id) }));

/** Pride indicator: seconds spoken out loud today (resets each day). */
export const addSpokenTime = (d: { day: string; seconds: number } | undefined, sec: number, day = today()) =>
  ({ day, seconds: (d?.day === day ? d.seconds : 0) + Math.max(0, sec) });
export const spokenToday = (p: Progress, day = today()) => (p.spoken?.day === day ? p.spoken.seconds : 0);
export const addSpoken = (sec: number) => update((p) => ({ ...p, spoken: addSpokenTime(p.spoken, sec) }));
export const finishOnboarding = (xp: number) => update((p) => ({ ...p, onboarded: true, xp: p.xp + xp }));

/** "Advance" exam: the learner's current class only, never a class that ends in a defense (1, 12, 16) or C1/C2. */
export const ADVANCE_RETRY_MS = 24 * 60 * 60 * 1000;
export const advanceExamClass = (p: Progress): number | null => {
  const t = nextLearningTopic(p);
  const n = t ? Number(t.id.split(".")[0]) : NaN;
  if (!Number.isFinite(n) || n === 1 || requiredDefense(n + 1) !== null || n === 12 || n === 16 || comingSoon(n) || comingSoon(n + 1)) return null;
  return p.examsPassed.includes(n) ? null : n;
};
/** When a failed advance exam can be tried again (null = now). */
export const advanceRetryAt = (p: Progress, n: number, now = Date.now()): number | null => {
  const at = p.advanceFailedAt?.[String(n)];
  const next = at ? Date.parse(at) + ADVANCE_RETRY_MS : 0;
  return next > now ? next : null;
};
/** Passing completes the class: its themes count as done and the next class opens. */
export const passAdvance = (q: Progress, n: number): Progress => ({
  ...q,
  xp: q.xp + 100,
  examsPassed: [...new Set([...q.examsPassed, n])],
  topicsDone: [...new Set([...q.topicsDone, ...(LEVELS.find((l) => l.n === n)?.topics.map((t) => t.id) ?? [])])],
});
export const failAdvance = (q: Progress, n: number, now = new Date()): Progress => ({
  ...q,
  advanceFailedAt: { ...q.advanceFailedAt, [String(n)]: now.toISOString() },
});
