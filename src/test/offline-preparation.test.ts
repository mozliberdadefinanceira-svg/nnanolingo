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

describe("offline classes", () => {
  it("saves lessons from A1 to B2 only, never C1 or C2", async () => {
    const { OFFLINE_ROUTES, OFFLINE_LEVELS } = await import("@/lib/pwa");
    const classes = OFFLINE_ROUTES.filter((route) => route.startsWith("/licao/")).map((route) => Number(route.slice(7).split(".")[0]));
    expect(Math.min(...classes)).toBe(1);
    expect(Math.max(...classes)).toBe(16);
    expect(OFFLINE_LEVELS.map((level) => level.n)).toEqual(Array.from({ length: 16 }, (_, index) => index + 1));
    expect(OFFLINE_ROUTES).toContain("/licao/16.1");
    expect(OFFLINE_ROUTES.some((route) => /^\/licao\/(1[7-9]|2[0-4])\./.test(route))).toBe(false);
  });
});

describe("offline download by level", () => {
  it("keeps the current level and the next one by default", async () => {
    const { defaultOfflineLevels, OFFLINE_LEVEL_IDS } = await import("@/lib/offline-levels");
    const { DEFAULT } = await import("@/lib/progress");
    expect(OFFLINE_LEVEL_IDS).toEqual(["A1", "A2", "B1", "B2"]);
    expect(defaultOfflineLevels(DEFAULT)).toEqual(["A1", "A2"]);
    const placed = (n: number) => ({ ...DEFAULT, profile: { reason: "", dailyMinutes: 10, level: `c${n}` } }) as typeof DEFAULT;
    expect(defaultOfflineLevels(placed(6))).toEqual(["A2", "B1"]);
    expect(defaultOfflineLevels(placed(8))).toEqual(["B1", "B2"]);
    expect(defaultOfflineLevels(placed(16))).toEqual(["B2"]);
  });
  it("adds the levels the learner asks for, up to all four, and never C1 or C2", async () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", { getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => { store.set(key, value); } });
    const { chooseOfflineLevels, offlineLevelsFor } = await import("@/lib/offline-levels");
    const { DEFAULT } = await import("@/lib/progress");
    expect(offlineLevelsFor("u1", DEFAULT)).toEqual(["A1", "A2"]);
    chooseOfflineLevels("u1", ["B2", "C1", "C2"]);
    expect(offlineLevelsFor("u1", DEFAULT)).toEqual(["A1", "A2", "B2"]);
    chooseOfflineLevels("u1", ["A1", "A2", "B1", "B2"]);
    expect(offlineLevelsFor("u1", DEFAULT)).toEqual(["A1", "A2", "B1", "B2"]);
    expect(offlineLevelsFor("u2", DEFAULT)).toEqual(["A1", "A2"]);
  });
  it("downloads only the chosen levels' recordings and lesson pages, plus what every level shares", async () => {
    const { levelAudioUrls, levelRoutes } = await import("@/lib/offline-levels");
    const { lessonAudioUrls, recordedSequence } = await import("@/lib/audio-catalog");
    const { OFFLINE_ROUTES } = await import("@/lib/pwa");
    const { LEVELS } = await import("@/lib/content");
    const levelsOf = (await import("@/lib/audio-levels.json")).default as Record<string, string[]>;
    const sizes = (await import("@/lib/audio-sizes.json")).default as Record<string, number>;
    const all = lessonAudioUrls("mz");
    const megabytes = (urls: string[]) => urls.reduce((sum, url) => sum + (sizes[url] ?? 0), 0) / 1e6;
    const start = levelAudioUrls(all, levelsOf, ["A1", "A2"]);
    expect(megabytes(start)).toBeLessThan(megabytes(all) - 80);
    expect(levelAudioUrls(all, levelsOf, ["A1", "A2", "B1", "B2"])).toEqual(all);
    for (const levels of Object.values(levelsOf)) for (const id of levels) expect(["A1", "A2", "B1", "B2"]).toContain(id);
    // Every recorded word of a kept class is inside the download for its level.
    for (const [n, band] of [[3, "A1"], [7, "A2"], [10, "B1"], [15, "B2"]] as const) {
      const kept = new Set(levelAudioUrls(lessonAudioUrls(), levelsOf, [band]));
      for (const word of LEVELS.find((level) => level.n === n)?.topics.flatMap((topic) => topic.words) ?? [])
        for (const clip of recordedSequence([{ text: word.en, lang: "en-US" }], true) ?? []) expect(kept.has(clip.url), `${n} ${word.en}`).toBe(true);
    }
    const routes = levelRoutes(OFFLINE_ROUTES, ["B1"]);
    expect(routes).toContain("/jogos"); expect(routes).toContain("/licao/8.1"); expect(routes).toContain("/licao/12.1");
    expect(routes).not.toContain("/licao/1.1"); expect(routes).not.toContain("/licao/13.1");
  });
});
