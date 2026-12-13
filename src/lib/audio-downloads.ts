/** Public lesson recordings are device-wide; no learner recordings or account data enter this cache. */
export const LESSON_AUDIO_CACHE = "lesson-audio";
export type DownloadProgress = { completed: number; total: number };
let downloading: Promise<boolean> | undefined;
const observers = new Set<(progress: DownloadProgress) => void>();

export async function downloadLessonArt(urls: string[]): Promise<void> {
  if (typeof caches === "undefined" || typeof navigator === "undefined" || !navigator.onLine) return;
  try {
    const cache = await caches.open("mascot-media");
    await Promise.all(urls.map(async (url) => {
      if (await cache.match(url)) return;
      const response = await fetch(url);
      if (response.ok) await cache.put(url, response);
    }));
  } catch { /* Retry on reconnect without blocking a lesson. */ }
}

export async function downloadLessonAudio(urls: string[], onProgress?: (progress: DownloadProgress) => void): Promise<boolean> {
  if (typeof caches === "undefined" || typeof navigator === "undefined" || !navigator.onLine) return false;
  if (onProgress) observers.add(onProgress);
  if (downloading) { try { return await downloading; } finally { if (onProgress) observers.delete(onProgress); } }
  downloading = (async () => {
    try {
      await navigator.storage?.persist?.().catch(() => false);
      const cache = await caches.open(LESSON_AUDIO_CACHE);
      const pending = [...new Set(urls)];
      const total = pending.length; let completed = 0;
      const report = () => observers.forEach((fn) => fn({ completed, total }));
      report();
      const worker = async () => {
        while (navigator.onLine && pending.length) {
          const url = pending.shift();
          if (!url) break;
          try {
            if (await cache.match(url)) { completed++; report(); continue; }
            // Whole responses, never partial ranges, so seeking works without a connection.
            const response = await fetch(url, { credentials: "same-origin" });
            if (response.ok && response.status === 200) { await cache.put(url, response); completed++; report(); }
          } catch { /* Retried on the next online/login event; keep completed collections. */ }
        }
      };
      await Promise.all([worker(), worker()]);
      return completed === total;
    } catch { return false; /* Private browsing/storage quota must not prevent learning. */ }
  })().finally(() => { downloading = undefined; });
  try { return await downloading; } finally { if (onProgress) observers.delete(onProgress); }
}

export async function savedAudioUrl(url: string): Promise<string | undefined> {
  if (typeof caches === "undefined") return undefined;
  try {
    const response = await (await caches.open(LESSON_AUDIO_CACHE)).match(url);
    if (response) return URL.createObjectURL(await response.blob());
  } catch { /* Fall back to the original recording, never device speech. */ }
  return undefined;
}