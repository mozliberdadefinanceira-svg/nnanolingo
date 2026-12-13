import { afterEach, describe, expect, it, vi } from "vitest";
import pending from "@/lib/pending-audio-prompts.json";
import classOnePack from "@/lib/voice-pack-greetings.json";
import { recordedSequence, lessonAudioUrls } from "@/lib/audio-catalog";
import { setVoiceScope } from "@/lib/voice-audio";
import { downloadLessonAudio, savedAudioUrl } from "@/lib/audio-downloads";

afterEach(() => { setVoiceScope(null); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("Francisca instructions and complete Class 1 offline recordings", () => {
  it("provides all 15 exact instructions in both Portuguese tags with Francisca, never Sulafat", async () => {
    const { voiceClip } = await import("@/lib/voice-audio");
    expect(pending).toHaveLength(15);
    for (const text of pending) for (const lang of ["pt-BR", "pt-PT"]) {
      const clip = voiceClip([{ text, lang }]);
      expect(clip?.voice, text).toBe("pt-BR-FranciscaNeural");
      expect(clip?.end, text).toBeGreaterThan(clip?.start ?? Infinity);
      expect(clip?.words.length, text).toBeGreaterThan(0);
    }
  });

  it("includes every new Class 1 narration in the offline download and preserves its scoped voice", () => {
    const urls = lessonAudioUrls();
    expect(classOnePack.length).toBeGreaterThan(0);
    const classOneUrls = [...new Set(classOnePack.map(row => row.url))];
    expect(urls.slice(0, classOneUrls.length)).toEqual(classOneUrls);
    setVoiceScope("greetings");
    for (const row of classOnePack) {
      expect(urls, row.url).toContain(row.url);
      const parts = (JSON.parse(row.key) as [string, string][]).map(([text, lang]) => ({ text, lang }));
      expect(recordedSequence(parts, true)?.[0]?.url, row.key).toBe(row.url);
    }
  });

  it("resumes incomplete downloads, rejects partial responses and reads the completed audio while offline", async () => {
    const saved = new Map<string, Response>();
    const urls = [...new Set(classOnePack.map(row => row.url))];
    const first = urls[0]; const second = urls[1];
    if (!first || !second) throw new Error("Missing Class 1 collections");
    let retry = false;
    vi.stubGlobal("caches", { open: async () => ({
      match: async (url: string) => saved.get(url)?.clone(),
      put: async (url: string, response: Response) => { saved.set(url, response); },
    }) });
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    const fetcher = vi.fn(async (url: string) => {
      if (!retry && url === first) throw new Error("Disconnected");
      return new Response("audio", { status: !retry && url === second ? 206 : 200 });
    });
    vi.stubGlobal("fetch", fetcher);
    await downloadLessonAudio(urls);
    expect(saved.has(first)).toBe(false);
    expect(saved.has(second)).toBe(false);
    expect(saved.size).toBe(urls.length - 2);
    retry = true;
    await downloadLessonAudio(urls);
    expect(saved.size).toBe(urls.length);
    expect(fetcher).toHaveBeenCalledTimes(urls.length + 2);
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    const create = vi.fn(() => "blob:local-class-one");
    vi.stubGlobal("URL", { createObjectURL: create });
    expect(await savedAudioUrl(first)).toBe("blob:local-class-one");
    await downloadLessonAudio(urls);
    expect(fetcher).toHaveBeenCalledTimes(urls.length + 2);
  });
});