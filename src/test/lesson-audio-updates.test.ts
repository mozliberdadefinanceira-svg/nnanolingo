import { afterEach, describe, expect, it, vi } from "vitest";
import { recordedClip, recordedSequence, lessonAudioUrls } from "@/lib/audio-catalog";
import { LESSON_OPENING, FLAG_RULE, lessonInstruction } from "@/lib/guidance";
import { isNewCurriculumTopic } from "@/lib/lessons";
import { LEVELS } from "@/lib/content";
import { pronunciationGuide } from "@/lib/pronunciation";
import { cancelSpeech, speak, speakSequence, threeSpeeds } from "@/lib/speech";
import { downloadLessonAudio } from "@/lib/audio-downloads";

afterEach(() => {
  cancelSpeech(); vi.useRealTimers(); vi.unstubAllGlobals();
  (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ = true;
});

describe("recorded-only curriculum", () => {
  it("has recorded opening, exercise transition, flags and feedback in both Portuguese tags", () => {
    for (const lang of ["pt-PT", "pt-BR"]) for (const text of [LESSON_OPENING, FLAG_RULE,
      "Parabéns! Aprendeste as palavras desta aula. Agora vamos aos exercícios.", "Correto!",
      "Vê a correção e tenta de novo.", "Toca no microfone quando estiveres pronto.",
      "Eu mostro e digo uma palavra. Quando estiveres pronto, toca no microfone e fala."]) {
      const clip = recordedClip([{ text, lang }], true);
      expect(clip, text).toBeDefined();
      expect(clip?.end).toBeGreaterThan(clip?.start ?? Infinity);
    }
  });
  it("covers every legacy lesson with recorded lesson instructions", () => {
    expect(LEVELS).toHaveLength(24);
    for (const level of LEVELS) for (const topic of level.topics.filter((item) => !isNewCurriculumTopic(item.id))) for (const word of topic.words) {
      expect(recordedSequence(lessonInstruction("sayEn", word, "mz", true), true), word.en).toBeDefined();
    }
  });
  it("uses dictionary pronunciation for advanced words and preserves the requested examples", () => {
    expect(pronunciationGuide("water")).toBe("uó-târ");
    expect(pronunciationGuide("hello")).toBe("Hélou");
    expect(pronunciationGuide("I am")).toBe("ai · ém");
    expect(pronunciationGuide("sarcastic")).toBe("sar-kés-tik");
    for (const level of LEVELS) for (const topic of level.topics) for (const word of topic.words) {
      expect(pronunciationGuide(word.en), word.en).not.toContain("…");
    }
  });
  it("never invokes device synthesis for missing recordings or broken audio", async () => {
    (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ = false;
    const native = vi.fn(); const error = vi.fn();
    vi.stubGlobal("speechSynthesis", { speak: native, cancel: vi.fn() });
    speak("A personalised sentence without a recording");
    speakSequence([{ text: "An unavailable recording", lang: "en-US" }], { onError: error });
    await Promise.resolve();
    expect(native).not.toHaveBeenCalled(); expect(error).toHaveBeenCalledOnce();
  });
  it("plays three speeds from real audio without device synthesis", async () => {
    vi.useFakeTimers();
    (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ = false;
    const native = vi.fn(); const rates: number[] = []; const end = vi.fn();
    class AudioClip {
      preload = ""; currentTime = 0; playbackRate = 1;
      onloadedmetadata: (() => void) | null = null;
      onplaying: (() => void) | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(_url: string) { setTimeout(() => this.onloadedmetadata?.(), 1); }
      play() { rates.push(this.playbackRate); this.onplaying?.(); setTimeout(() => { this.currentTime = 100000; this.onended?.(); }, 10); return Promise.resolve(); }
      pause() {}
    }
    vi.stubGlobal("Audio", AudioClip); vi.stubGlobal("speechSynthesis", { speak: native, cancel: vi.fn() });
    speakSequence(threeSpeeds("Hello"), { onEnd: end });
    await vi.advanceTimersByTimeAsync(1400);
    expect(rates).toEqual([0.85, 0.92, 1]);
    expect(end).toHaveBeenCalledOnce(); expect(native).not.toHaveBeenCalled();
  });
  it("downloads whole collections before any lesson and skips saved collections on reconnect", async () => {
    const saved = new Map<string, Response>();
    const fetcher = vi.fn(async () => new Response("recorded audio", { status: 200 }));
    vi.stubGlobal("caches", { open: async () => ({ match: async (url: string) => saved.get(url), put: async (url: string, response: Response) => { saved.set(url, response); } }) });
    vi.stubGlobal("fetch", fetcher);
    const urls = lessonAudioUrls();
    expect(new Set(urls).size).toBeGreaterThanOrEqual(42);
    await downloadLessonAudio(urls);
    expect(saved.size).toBe(urls.length);
    await downloadLessonAudio(urls);
    expect(fetcher).toHaveBeenCalledTimes(urls.length);
  });
});