import { whenMicrophoneIdle } from "./microphone";

/** Public lesson recordings are device-wide; no learner recordings or account data enter this cache. */
export const LESSON_AUDIO_CACHE = "lesson-audio";
export type DownloadProgress = { completed: number; total: number; /** 0–1, by bytes when sizes are known. */ fraction: number };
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

/** No byte for this long means the connection hung: drop the file so the others continue and a later pass resumes it. */
export const DOWNLOAD_STALL_MS = 30_000;
const DOWNLOAD_WORKERS = 4;

/** Reads a whole response while reporting bytes, so a 10 MB pack moves the bar instead of looking frozen. */
async function readWhole(response: Response, onBytes: (count: number) => void, touch: () => void, hold: () => void): Promise<Response> {
  const reader = response.body?.getReader?.();
  if (!reader) return response;
  const chunks: Uint8Array[] = []; let length = 0;
  for (;;) {
    // While the learner is speaking the download stops reading, so the connection belongs to the voice service.
    hold(); await whenMicrophoneIdle(); touch();
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); length += value.byteLength; onBytes(value.byteLength); touch();
  }
  const whole = new Uint8Array(length); let offset = 0;
  for (const chunk of chunks) { whole.set(chunk, offset); offset += chunk.byteLength; }
  return new Response(whole, { status: 200, headers: response.headers });
}

/**
 * Saves whole recordings for offline lessons. With `sizes` (bytes per URL) progress follows the
 * megabytes really downloaded; without it, the number of finished files.
 */
export async function downloadLessonAudio(urls: string[], onProgress?: (progress: DownloadProgress) => void, sizes?: Record<string, number>): Promise<boolean> {
  if (typeof caches === "undefined" || typeof navigator === "undefined" || !navigator.onLine) return false;
  if (onProgress) observers.add(onProgress);
  if (downloading) { try { return await downloading; } finally { if (onProgress) observers.delete(onProgress); } }
  downloading = (async () => {
    try {
      await navigator.storage?.persist?.().catch(() => false);
      const cache = await caches.open(LESSON_AUDIO_CACHE);
      const pending = [...new Set(urls)];
      const total = pending.length; let completed = 0;
      const weight = (url: string) => Math.max(1, sizes?.[url] ?? 0);
      const totalBytes = sizes ? pending.reduce((sum, url) => sum + weight(url), 0) : 0;
      let doneBytes = 0; const partial = new Map<string, number>();
      let lastReport = 0;
      const report = (force = true) => {
        const now = Date.now();
        if (!force && now - lastReport < 250) return;
        lastReport = now;
        let moving = 0; partial.forEach((bytes, url) => { moving += Math.min(bytes, weight(url)); });
        const fraction = total === 0 ? 1 : sizes ? Math.min(1, (doneBytes + moving) / totalBytes) : completed / total;
        observers.forEach((fn) => fn({ completed, total, fraction }));
      };
      const finished = (url: string) => { partial.delete(url); doneBytes += weight(url); completed++; report(); };
      report();
      const worker = async () => {
        while (navigator.onLine && pending.length) {
          await whenMicrophoneIdle();
          const url = pending.shift();
          if (!url) break;
          const abort = typeof AbortController === "undefined" ? undefined : new AbortController();
          let stall: ReturnType<typeof setTimeout> | undefined;
          const touch = () => { clearTimeout(stall); if (abort) stall = setTimeout(() => abort.abort(), DOWNLOAD_STALL_MS); };
          try {
            if (await cache.match(url)) { finished(url); continue; }
            touch();
            // Whole responses, never partial ranges, so seeking works without a connection.
            const response = await fetch(url, { credentials: "same-origin", ...(abort ? { signal: abort.signal } : {}) });
            if (response.ok && response.status === 200) {
              const whole = await readWhole(response, (count) => { partial.set(url, (partial.get(url) ?? 0) + count); report(false); }, touch, () => clearTimeout(stall));
              await cache.put(url, whole); finished(url);
            } else { partial.delete(url); report(); }
          } catch { partial.delete(url); report(); /* Retried on the next pass or online/login event; keep completed collections. */ }
          finally { clearTimeout(stall); }
        }
      };
      await Promise.all(Array.from({ length: DOWNLOAD_WORKERS }, worker));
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