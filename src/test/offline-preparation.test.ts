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
