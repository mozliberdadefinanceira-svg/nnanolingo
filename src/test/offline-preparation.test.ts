import { afterEach, describe, expect, it, vi } from "vitest";
import { runOfflinePreparation } from "@/lib/offline-preparation";
import { downloadLessonAudio } from "@/lib/audio-downloads";
afterEach(() => vi.unstubAllGlobals());
describe("verified offline preparation", () => {
  it("starts at zero and reaches 100 only after every stage succeeds", async () => {
    const values: number[] = [];
    let finished = false;
    const success = await runOfflinePreparation([
      async report => { report(1); return true; },
      async report => { report(1); expect(values).not.toContain(100); finished = true; return true; },
    ], p => { if (p === 100) expect(finished).toBe(true); values.push(p); });
    expect(success).toBe(true); expect(values[0]).toBe(0); expect(values.at(-1)).toBe(100);
  });
  it("never announces completion when a stage fails", async () => {
    const values: number[] = [];
    expect(await runOfflinePreparation([async report => { report(1); return false; }], p => values.push(p))).toBe(false);
    expect(values).not.toContain(100);
  });
  it("counts only successfully cached whole audio files and resumes missing files", async () => {
    const saved = new Map<string, Response>();
    vi.stubGlobal("caches", { open: async () => ({ match: async (url: string) => saved.get(url), put: async (url: string, response: Response) => saved.set(url, response) }) });
    const fetcher = vi.fn(async (url: string) => new Response("audio", { status: url === "/missing" ? 503 : 200 }));
    vi.stubGlobal("fetch", fetcher);
    const progress: number[] = [];
    expect(await downloadLessonAudio(["/ok", "/missing"], p => progress.push(p.completed))).toBe(false);
    expect(progress.at(-1)).toBe(1);
    fetcher.mockImplementation(async () => new Response("audio", { status: 200 }));
    expect(await downloadLessonAudio(["/ok", "/missing"])).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(3);
  });
});

describe("offline preparation speed and progress", () => {
  it("downloads only the learner's country packs and knows every file's size", async () => {
    const { lessonAudioUrls } = await import("@/lib/audio-catalog");
    const sizes = (await import("@/lib/audio-sizes.json")).default as Record<string, number>;
    const mz = lessonAudioUrls("mz"); const br = lessonAudioUrls("br");
    expect(mz.some((url) => /-br\.mp3$/.test(url))).toBe(false);
    expect(br.some((url) => /-mz\.mp3$/.test(url))).toBe(false);
    expect(mz.some((url) => /-mz\.mp3$/.test(url))).toBe(true);
    for (const url of lessonAudioUrls()) expect(sizes[url], url).toBeGreaterThan(0);
    // Uncompressed takes made the download several times heavier than needed.
    const megabytes = (urls: string[]) => urls.reduce((sum, url) => sum + (sizes[url] ?? 0), 0) / 1e6;
    expect(megabytes(mz)).toBeLessThan(480);
    expect(Math.max(...mz.map((url) => sizes[url] ?? 0))).toBeLessThan(12e6);
  });
  it("moves the bar by bytes while a large file is still arriving", async () => {
    const saved = new Map<string, Response>();
    vi.stubGlobal("caches", { open: async () => ({ match: async (url: string) => saved.get(url), put: async (url: string, response: Response) => saved.set(url, response) }) });
    vi.stubGlobal("fetch", vi.fn(async (url: string) => { if (url === "/big") await new Promise((resolve) => setTimeout(resolve, 30)); return new Response(new Uint8Array(url === "/big" ? 900 : 100), { status: 200 }); }));
    const fractions: number[] = [];
    expect(await downloadLessonAudio(["/small", "/big"], p => fractions.push(p.fraction), { "/small": 100, "/big": 900 })).toBe(true);
    expect(fractions.at(-1)).toBe(1);
    expect(fractions).toContain(0.1);
    expect((await (saved.get("/big") as Response).arrayBuffer()).byteLength).toBe(900);
  });
  it("gives audio most of the bar", async () => {
    const values: number[] = [];
    await runOfflinePreparation([async report => { report(0.5); return true; }, async () => true], p => values.push(p), [90, 10]);
    expect(values).toContain(45);
  });
});
