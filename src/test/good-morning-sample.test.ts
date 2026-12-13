import { describe, expect, it, vi, afterEach } from "vitest";
import {
  captionWords,
  MORNING_CAPTIONS,
  drawProgress,
  morningFrame,
  loadMorningAudio,
  MORNING_AUDIO,
  MORNING_DURATION,
} from "@/lib/good-morning-sample";

afterEach(() => vi.unstubAllGlobals());
describe("isolated whiteboard sample", () => {
  it("draws each object in one or two seconds without a free-running clock", () => {
    expect(drawProgress(8, 8, 1.8)).toBe(0);
    expect(drawProgress(8.9, 8, 1.8)).toBeCloseTo(0.5);
    expect(drawProgress(9.8, 8, 1.8)).toBe(1);
    expect(morningFrame(8.9)).toEqual(morningFrame(8.9));
  });
  it("reveals Good morning only with its recorded English cue", () => {
    expect(morningFrame(8.5).greeting).toBe(0);
    expect(morningFrame(11.1).caption?.english).toBe(true);
    expect(morningFrame(11.1).speaker).toBe("student");
    expect(morningFrame(14.1).speaker).toBe("teacher");
    expect(morningFrame(12.5).caption).toBeUndefined();
    expect(morningFrame(MORNING_DURATION).finished).toBe(true);
  });
  it("plays the saved Ava recording without any network request offline", async () => {
    const blob = new Blob(["saved Ava"], { type: "audio/mpeg" });
    const match = vi.fn().mockResolvedValue({ ok: true, blob: async () => blob });
    const fetch = vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("caches", { open: async () => ({ match }) });
    vi.stubGlobal("fetch", fetch);
    expect(await loadMorningAudio()).toEqual({ blob, saved: true });
    expect(match).toHaveBeenCalledWith(MORNING_AUDIO);
    expect(fetch).not.toHaveBeenCalled();
  });
  it("fails visibly rather than silently using another voice when not downloaded", async () => {
    vi.stubGlobal("caches", { open: async () => ({ match: async () => undefined }) });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));
    await expect(loadMorningAudio()).rejects.toThrow("Não foi possível carregar a voz");
  });
  it("highlights caption words in spoken order and marks key words", () => {
    const cue = MORNING_CAPTIONS[3]!;
    const early = captionWords(cue, cue.start + 0.1);
    expect(early.map((w) => w.state)).toEqual(["active", "pending"]);
    expect(captionWords(cue, cue.end).every((w) => w.state === "spoken")).toBe(true);
    expect(early.every((w) => w.key)).toBe(true);
    expect(captionWords(MORNING_CAPTIONS[0]!, 1).filter((w) => w.key).map((w) => w.text)).toEqual(["inglês."]);
  });
});
