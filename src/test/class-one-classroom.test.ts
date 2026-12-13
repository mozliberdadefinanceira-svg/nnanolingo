import { setVoiceScope } from "@/lib/voice-audio";
import { hasCompleteClassOneSulafat } from "@/lib/class-one-experience";
import { describe, expect, it } from "vitest";
import { recordedSequence } from "@/lib/audio-catalog";
import { applyAnswer } from "@/lib/progress";
import {
  CLASS_ONE_GENERIC,
  classOneAnswerMatches,
  classOneArticleBlock,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneQuizPassed,
  classOneRecoveryWords,
  classOneReviewQuestions,
  classOneTopics,
} from "@/lib/class-one-lessons";

describe("1ª Classe — sala de aula completa", () => {
  it("keeps exactly the ten requested topics and teaches every expression", () => {
    const topics = classOneTopics();
    expect(topics).toHaveLength(10);
    for (const topic of topics) {
      const blocks = classOneBlocks(topic.id, "mz");
      for (const word of topic.words) {
        const block = blocks.find((item) => item.id === `teach-${word.id}`);
        expect(block, `${topic.id}: ${word.en}`).toBeDefined();
        expect(block?.parts.some((part) => part.lang === "en-US" && part.text === word.en)).toBe(
          true,
        );
        if (hasCompleteClassOneSulafat(topic.id)) expect(block?.parts.length).toBeLessThanOrEqual(3);
        else expect(block?.parts.filter((part) => part.lang.startsWith("pt")).length).toBeGreaterThanOrEqual(4);
      }
      expect(blocks.some((block) => block.id.startsWith("memory-"))).toBe(!hasCompleteClassOneSulafat(topic.id));
      expect(blocks.at(-1)?.id).toBe(`conversation-${topic.id}`);
      expect(classOneOpeningParts(topic.id, "mz", false)[0]?.text).toContain("Bem-vindo");
      expect(classOneOpeningParts(topic.id, "mz", true)[0]?.text).toContain("Bem-vindo de volta");
    }
  });

  it("assesses every new expression and passes new content at 85%", () => {
    for (const topic of classOneTopics()) {
      const quiz = classOneQuiz(topic.id, "mz");
      expect(quiz.length).toBeGreaterThanOrEqual(topic.words.length);
      if (hasCompleteClassOneSulafat(topic.id)) {
        expect(quiz.every((question) => question.kind === "translate")).toBe(true);
        expect(new Set(quiz.map((question) => question.promptLang))).toEqual(new Set(["en", "pt"]));
        expect(quiz).toHaveLength(topic.words.length + (topic.id === "1.1" ? 4 : 2));
      } else {
        expect(quiz.some((question) => question.kind === "scene")).toBe(true);
        expect(quiz.some((question) => question.kind === "meaning")).toBe(true);
      }
    }
    expect(classOneQuizPassed(9, 10)).toBe(true);
    expect(classOneQuizPassed(17, 20)).toBe(true);
    expect(classOneQuizPassed(8, 10)).toBe(false);
    expect(classOneQuizPassed(0, 0)).toBe(false);
  });

  it("returns only the missed concepts for targeted reteaching", () => {
    expect(classOneRecoveryWords("1.10", ["translate-pt-en-g1-that", "combo-this-phone"])).toEqual([
      "g1-that",
      "g1-this",
    ]);
    expect(classOneRecoveryWords("1.1", ["translate-pt-en-g1-goodmorning"])).toEqual(["g1-goodmorning"]);
  });

  it("teaches the article a explicitly, including when water does not use it", () => {
    const block = classOneArticleBlock("mz");
    const script = block.parts.map((part) => part.text).join(" ");
    expect(script).toContain("um ou uma");
    expect(script).toContain("a phone");
    expect(script).toContain("a table");
    expect(script).toContain("Não usamos a");
    expect(script).toContain("water");
    const recovery = classOneBlocks("1.9", "mz", ["g1-phone"]);
    expect(recovery.some((item) => item.id === "teach-article-a")).toBe(true);
    expect(classOneBlocks("1.9", "mz", ["g1-water"]).some((item) => item.id === "teach-article-a")).toBe(false);
  });

  it("accepts the article answer and close accented attempts in the object quiz", () => {
    const question = classOneQuiz("1.9", "mz").find((item) => item.id === "translate-pt-en-g1-bed");
    if (!question) throw new Error("Missing article question");
    expect(classOneAnswerMatches(question, ["a bed"])).toBe(true);
    expect(classOneAnswerMatches(question, ["a bad"])).toBe(true);
  });

  it("builds a short later-day review even when all due words belong to one topic", () => {
    const ids = ["g1-hello", "g1-hi", "g1-goodmorning", "g1-goodafternoon", "g1-goodevening"];
    const review = classOneReviewQuestions(ids, "mz");
    expect(review).toHaveLength(5);
    expect(review.map((question) => question.sourceId)).toEqual(ids);
      expect(
        review.every((question) => question.kind === "scene" || question.kind === "meaning" || question.kind === "translate"),
    ).toBe(true);
  });

  it("schedules the short review for another day after guided and unaided practice", () => {
    expect(applyAnswer(undefined, true, true, "2026-12-06").due).toBe("2026-12-07");
    expect(applyAnswer(undefined, true, false, "2026-12-06").due).toBe("2026-12-07");
  });

  it("has an offline recording for every opening, teaching block and generic prompt", () => {
    for (const topic of classOneTopics()) {
      setVoiceScope(hasCompleteClassOneSulafat(topic.id) ? "greetings" : null);
      for (const locale of ["mz", "br"] as const) {
        for (const returning of [false, true]) {
          expect(
            recordedSequence(classOneOpeningParts(topic.id, locale, returning), true),
            `${topic.id} opening ${locale}`,
          ).toBeDefined();
        }
        for (const block of classOneBlocks(topic.id, locale)) {
          expect(
            recordedSequence(block.parts, true),
            `${topic.id} ${block.id} ${locale}`,
          ).toBeDefined();
        }
      }
    }
    setVoiceScope(null);
    for (const locale of ["pt-PT", "pt-BR"])
      for (const text of Object.values(CLASS_ONE_GENERIC)) {
        expect(
          recordedSequence([{ text, lang: locale }], true),
          `${locale}: ${text}`,
        ).toBeDefined();
      }
    setVoiceScope(null);
  });
});
