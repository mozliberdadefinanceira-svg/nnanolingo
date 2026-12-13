import { useSyncExternalStore } from "react";
import { downloadLessonAudio } from "./audio-downloads";
import { lessonAudioUrls } from "./audio-catalog";
import { MASCOT_ASSETS } from "./mentor";
import { downloadOfflinePages, offlineRegistrationRefused } from "./pwa";
import { localAccountId } from "./local-account";

export type OfflinePreparation = { userId: string | null; percent: number; phase: "idle" | "preparing" | "complete" | "paused" | "preview" | "unsupported" };
const initial: OfflinePreparation = { userId: null, percent: 0, phase: "idle" };
let state = initial;
const listeners = new Set<() => void>();
function publish(next: OfflinePreparation) { state = next; listeners.forEach(fn => fn()); }
export function useOfflinePreparation() { return useSyncExternalStore(fn => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => state, () => initial); }

export async function runOfflinePreparation(steps: ((report: (fraction: number) => void) => Promise<boolean>)[], report: (percent: number) => void): Promise<boolean> {
  report(0);
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index];
    if (!step || !await step(fraction => report(Math.min(99, Math.floor(((index + Math.max(0, Math.min(1, fraction))) / steps.length) * 100))))) return false;
  }
  report(100);
  return true;
}
let running: Promise<void> | undefined;
export async function prepareOfflineForAccount(userId: string) {
  if (running) { await running; if (localAccountId() === userId && state.userId !== userId) return prepareOfflineForAccount(userId); return; }
  if (typeof window === "undefined" || localAccountId() !== userId) return;
  if (offlineRegistrationRefused()) { publish({ userId, percent: 0, phase: "preview" }); return; }
  if (!navigator.onLine) { publish({ userId, percent: state.userId === userId ? state.percent : 0, phase: "paused" }); return; }
  if (!("serviceWorker" in navigator) || typeof caches === "undefined") { publish({ userId, percent: 0, phase: "unsupported" }); return; }
  running = (async () => {
    const report = (percent: number) => { if (localAccountId() === userId) publish({ userId, percent, phase: "preparing" }); };
    let success = false;
    try {
      success = await runOfflinePreparation([
        async progress => downloadLessonAudio(lessonAudioUrls(), p => progress(p.total ? p.completed / p.total : 1)),
        async progress => {
          const art = await caches.open("mascot-media");
          const urls = [...new Set(Object.values(MASCOT_ASSETS))];
          let done = 0;
          for (const url of urls) {
            if (!navigator.onLine || localAccountId() !== userId) return false;
            if (!await art.match(url)) { const r = await fetch(url); if (!r.ok) return false; await art.put(url, r); }
            progress(++done / urls.length);
          }
          return true;
        },
        async progress => { if (localAccountId() !== userId) return false; return downloadOfflinePages((done, total) => progress(done / total)); },
      ], report);
    } catch { /* Preserve completed caches; next online event or retry resumes. */ }
    if (localAccountId() === userId) publish({ userId, percent: success ? 100 : Math.min(state.percent, 99), phase: success ? "complete" : "paused" });
  })().finally(() => { running = undefined; });
  return running;
}
