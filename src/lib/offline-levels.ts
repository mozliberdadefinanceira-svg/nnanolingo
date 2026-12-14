import { LEVEL_BANDS, bandOf } from "./level-bands";
import { accountKey } from "./local-account";
import { nextLearningTopic, type Progress } from "./progress";
import { startLevelNumber } from "./plans";

/** Levels a learner may keep offline: every band that is open, never the ones still marked "Em breve". */
export const OFFLINE_LEVEL_IDS: string[] = LEVEL_BANDS.filter((band) => !band.soon).map((band) => band.id);
const ordered = (ids: Iterable<string>) => { const wanted = new Set(ids); return OFFLINE_LEVEL_IDS.filter((id) => wanted.has(id)); };

/** The level being studied plus the following one, so finishing a level offline never leaves the learner stuck. */
export function defaultOfflineLevels(progress: Progress): string[] {
  const topic = nextLearningTopic(progress)?.id;
  const classNumber = topic ? Number(topic.split(".")[0]) : startLevelNumber(progress.profile?.level);
  const at = Math.max(0, OFFLINE_LEVEL_IDS.indexOf(bandOf(classNumber).id));
  return OFFLINE_LEVEL_IDS.slice(at, at + 2);
}
const KEY = "nanolingo-offline-levels";
/** Extra levels the learner asked for on this device. */
export function chosenOfflineLevels(userId: string): string[] {
  try { const raw = JSON.parse(localStorage.getItem(accountKey(KEY, userId)) ?? "[]") as unknown; return Array.isArray(raw) ? ordered(raw.filter((id): id is string => typeof id === "string")) : []; }
  catch { return []; }
}
export function chooseOfflineLevels(userId: string, ids: string[]): void {
  try { localStorage.setItem(accountKey(KEY, userId), JSON.stringify(ordered([...chosenOfflineLevels(userId), ...ids]))); } catch { /* Private browsing keeps the default levels. */ }
}
/** Defaults always stay included, so advancing to a new level brings the next one without asking. */
export const offlineLevelsFor = (userId: string, progress: Progress) => ordered([...defaultOfflineLevels(progress), ...chosenOfflineLevels(userId)]);

/** Recordings for the wanted levels; files tied to no level (guidance, games, dialogues) are always kept. */
export const levelAudioUrls = (urls: string[], levelsOf: Record<string, string[]>, wanted: string[]) =>
  urls.filter((url) => { const levels = levelsOf[url]; return !levels || levels.some((id) => wanted.includes(id)); });
/** Lesson pages follow the same choice; the other offline pages are always saved. */
export const levelRoutes = (routes: string[], wanted: string[]) =>
  routes.filter((route) => { const lesson = /^\/licao\/(\d+)\./.exec(route); return !lesson || wanted.includes(bandOf(Number(lesson[1])).id); });
