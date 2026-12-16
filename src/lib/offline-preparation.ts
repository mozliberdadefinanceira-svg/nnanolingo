import { useSyncExternalStore } from "react";
import { downloadLessonAudio } from "./audio-downloads";
import { lessonAudioUrls } from "./audio-catalog";
import { MASCOT_ASSETS } from "./mentor";
import { loadCurriculumVoices } from "./voice-audio";
import { downloadOfflinePages, offlineRegistrationRefused, OFFLINE_ROUTES } from "./pwa";
import { chooseOfflineLevels, levelAudioUrls, levelRoutes, offlineLevelsFor } from "./offline-levels";
import { localAccountId } from "./local-account";
import { whenMicrophoneIdle } from "./microphone";
import { readProgress } from "./progress";

export type OfflinePreparation = { userId: string | null; percent: number; /** Levels (A1…B2) this preparation covers. */ levels: string[]; phase: "idle" | "preparing" | "complete" | "paused" | "preview" | "unsupported" };
const initial: OfflinePreparation = { userId: null, percent: 0, levels: [], phase: "idle" };
let state = initial;
const listeners = new Set<() => void>();
function publish(next: OfflinePreparation) { state = next; listeners.forEach(fn => fn()); }
export function useOfflinePreparation() { return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => state, () => initial); }

/** Steps run in order; `weights` says how much of the bar each one fills (equal shares when omitted). */
export async function runOfflinePreparation(steps: ((report: (fraction: number) => void) => Promise<boolean>)[], report: (percent: number) => void, weights?: number[]): Promise<boolean> {
  report(0);
  const share = steps.map((_, index) => Math.max(0, weights?.[index] ?? 1));
  const whole = share.reduce((sum, value) => sum + value, 0) || 1;
  let before = 0;
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index]; const mine = share[index] ?? 0; const base = before;
    if (!step || !await step(fraction => report(Math.min(99, Math.floor(((base + mine * Math.max(0, Math.min(1, fraction))) / whole) * 100))))) return false;
    before += mine;
  }
  report(100);
  return true;
}
/** Audio is nearly all of the download, so it fills most of the bar; mascot art and pages take seconds. */
export const OFFLINE_STEP_WEIGHTS = [92, 3, 5];
/** Passes over the audio list per preparation: a dropped file is retried without the learner tapping again. */
export const OFFLINE_AUDIO_PASSES = 3;
let running: Promise<void> | undefined;
export async function prepareOfflineForAccount(userId: string) {
  if (typeof window === "undefined") return;
  const levels = offlineLevelsFor(userId, readProgress());
  const same = () => state.userId === userId && state.levels.join() === levels.join();
  if (running) { await running; if (localAccountId() === userId && !same()) return prepareOfflineForAccount(userId); return; }
  if (localAccountId() !== userId) return;
  if (offlineRegistrationRefused()) { publish({ userId, percent: 0, levels, phase: "preview" }); return; }
  if (!navigator.onLine) { publish({ userId, percent: same() ? state.percent : 0, levels, phase: "paused" }); return; }
  if (!("serviceWorker" in navigator) || typeof caches === "undefined") { publish({ userId, percent: 0, levels, phase: "unsupported" }); return; }
  running = (async () => {
    const report = (percent: number) => { if (localAccountId() === userId) publish({ userId, percent, levels, phase: "preparing" }); };
    let success = false;
    try {
      success = await runOfflinePreparation([
        async progress => {
          const levelsOf = (await import("./audio-levels.json")).default as Record<string, string[]>;
          await loadCurriculumVoices();
          const urls = levelAudioUrls(lessonAudioUrls(readProgress().locale), levelsOf, levels);
          const sizes = (await import("./audio-sizes.json")).default as Record<string, number>;
          for (let pass = 0; pass < OFFLINE_AUDIO_PASSES; pass++) {
            if (!navigator.onLine || localAccountId() !== userId) return false;
            if (await downloadLessonAudio(urls, p => progress(p.fraction), sizes)) return true;
          }
          return false;
        },
        async progress => {
          const art = await caches.open("mascot-media");
          const urls = [...new Set(Object.values(MASCOT_ASSETS))];
          let done = 0;
          for (const url of urls) {
            await whenMicrophoneIdle();
            if (!navigator.onLine || localAccountId() !== userId) return false;
            if (!await art.match(url)) { const r = await fetch(url); if (!r.ok) return false; await art.put(url, r); }
            progress(++done / urls.length);
          }
          return true;
        },
        async progress => { if (localAccountId() !== userId) return false; return downloadOfflinePages((done, total) => progress(done / total), levelRoutes(OFFLINE_ROUTES, levels)); },
      ], report, OFFLINE_STEP_WEIGHTS);
    } catch { /* Preserve completed caches; next online event or retry resumes. */ }
    if (localAccountId() === userId) publish({ userId, percent: success ? 100 : Math.min(state.percent, 99), levels, phase: success ? "complete" : "paused" });
  })().finally(() => { running = undefined; });
  return running;
}

/** The learner asks for more levels (or all of them); what is already saved is kept and skipped. */
export function addOfflineLevels(userId: string, ids: string[]) { chooseOfflineLevels(userId, ids); return prepareOfflineForAccount(userId); }
