import { afterEach, describe, expect, it, vi } from "vitest";
import { classOneBlocks, classOneOpeningParts, classOneQuiz, CLASS_ONE_GENERIC } from "@/lib/class-one-lessons";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "@/lib/greetings-lesson";
import { recordedClip } from "@/lib/audio-catalog";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";
import { speakSequence } from "@/lib/speech";

afterEach(() => setVoiceScope(null));
describe("Cumprimentos (1.1)", () => {
  it("teaches each word briefly, without memory tricks", () => {
    const blocks = classOneBlocks("1.1", "mz");
    expect(blocks.some((b) => b.id.startsWith("memory-"))).toBe(false);
    for (const b of blocks.filter((b) => b.id.startsWith("teach-"))) expect(b.parts.length).toBeLessThanOrEqual(3);
    expect(JSON.stringify(blocks)).not.toMatch(/memoriz/i);
    expect(classOneOpeningParts("1.1", "mz", false)[0]?.text).toContain("Eu sou a tua professora");
    expect(classOneOpeningParts("1.1", "mz", true)[0]?.text).toContain("Vou ser a tua professora");
    expect(classOneOpeningParts("1.2", "mz", false)[0]?.text).toContain("Eu sou a tua professora");
  });
  it("practises pronunciation only for the hard expressions", () => {
    const hard = classOneBlocks("1.1", "mz").filter((b) => b.repeat).map((b) => b.sourceId);
    expect(hard.sort()).toEqual(["g1-goodafternoon", "g1-goodevening", "g1-howareyou"]);
  });
  it("speaks every line of the lesson with the single Sulafat voice", () => {
    setVoiceScope("greetings");
    for (const locale of ["mz", "br"] as const) {
      const lang = locale === "br" ? "pt-BR" : "pt-PT";
      const parts = [...classOneOpeningParts("1.1", locale, false), ...classOneOpeningParts("1.1", locale, true), ...classOneBlocks("1.1", locale).flatMap((b) => b.parts),
        { text: GREETINGS_EXERCISE_EN_PT, lang }, { text: GREETINGS_EXERCISE_PT_EN, lang },
        ...classOneQuiz("1.1", locale).filter((question) => question.promptLang === "en").map((question) => ({ text: question.prompt ?? "", lang: "en-US" })),
        ...(["teachingStart", "practiceStart", "practicePrompt", "quizStart", "correct", "wrongPractice", "wrongQuiz", "failed", "passed"] as const).map((k) => ({ text: CLASS_ONE_GENERIC[k], lang }))];
      for (const part of parts) expect(voiceClip([part])?.voice, part.text).toBe("Sulafat");
    }
  });
  it("keeps other lessons on their original voice", () => {
    expect(voiceClip([{ text: "Hi", lang: "en-US" }])?.voice).toBe("en-US-AvaMultilingualNeural");
  });
  it("never falls back to another recorded voice or the browser in Cumprimentos", async () => {
    setVoiceScope("greetings");
    expect(recordedClip([{ text: "Totally unrecorded phrase", lang: "en-US" }], true)).toBeUndefined();
    const onError = vi.fn();
    speakSequence([{ text: "Frase sem qualquer gravação Sulafat", lang: "pt-PT" }], { onError });
    await vi.waitFor(() => expect(onError).toHaveBeenCalledOnce());
  });
});
