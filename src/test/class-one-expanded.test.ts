import { describe, expect, it } from "vitest";
import { CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_HARD_WORDS, hasCompleteClassOneSulafat } from "@/lib/class-one-experience";
import {
  CLASS_ONE_GENERIC,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneTopics,
} from "@/lib/class-one-lessons";

const readyTopics = classOneTopics().filter((topic) => topic.id === "1.2");
const pendingTopics = classOneTopics().filter((topic) => !["1.1", "1.2"].includes(topic.id));

describe("modelo aprovado de Cumprimentos aplicado ao Tema 2", () => {
  it("mantém o conteúdo próprio e avalia cada expressão nos dois sentidos", () => {
    for (const topic of readyTopics) {
      const blocks = classOneBlocks(topic.id, "mz");
      const quiz = classOneQuiz(topic.id, "mz");
      for (const [index, word] of topic.words.entries()) {
        const teaching = blocks.find((block) => block.id === `teach-${word.id}`);
        expect(teaching?.parts.some((part) => part.lang === "en-US" && part.text === word.en)).toBe(true);
        const direction = index % 2 === 0 ? "en-pt" : "pt-en";
        expect(quiz.find((question) => question.id === `translate-${direction}-${word.id}`)).toMatchObject({
          sourceId: word.id,
          kind: "translate",
          prompt: direction === "en-pt" ? word.en : word.pt,
        });
      }
      expect(quiz).toHaveLength(topic.words.length + 2);
      expect(new Set(quiz.map((question) => question.promptLang))).toEqual(new Set(["en", "pt"]));
    }
  });

  it("usa explicações curtas, professora e pronúncia apenas nas expressões difíceis", () => {
    for (const topic of readyTopics) {
      const blocks = classOneBlocks(topic.id, "mz");
      expect(blocks.some((block) => block.id.startsWith("memory-"))).toBe(false);
      expect(JSON.stringify(blocks)).not.toMatch(/memoriz/i);
      for (const block of blocks.filter((item) => item.id.startsWith("teach-") && item.id !== "teach-article-a")) {
        expect(block.parts.length).toBeLessThanOrEqual(3);
      }
      const repeated = blocks.filter((block) => block.repeat).map((block) => block.sourceId);
      const expected = topic.words.filter((word) => CLASS_ONE_HARD_WORDS.has(word.id)).map((word) => word.id);
      expect(repeated).toEqual(expected);
      expect(classOneOpeningParts(topic.id, "mz", false)[0]?.text).toContain("Eu sou a tua professora");
      expect(classOneOpeningParts(topic.id, "mz", true)[0]?.text).toContain("Vou ser a tua professora");
    }
  });

  it("explica a provinha como uma experiência só com áudio, sem referências a imagens", () => {
    expect(CLASS_ONE_AUDIO_QUIZ_START).toContain("oitenta e cinco por cento");
    expect(CLASS_ONE_AUDIO_QUIZ_START).toContain("só áudio");
    expect(CLASS_ONE_AUDIO_QUIZ_START).not.toContain("Nas imagens");
    expect(CLASS_ONE_GENERIC.quizStart).toBeTruthy();
  });

  it("aplica o modelo de Cumprimentos também aos Temas 3–10", () => {
    for (const topic of pendingTopics) {
      expect(hasCompleteClassOneSulafat(topic.id)).toBe(true);
      expect(classOneBlocks(topic.id, "mz").some((block) => block.id.startsWith("memory-"))).toBe(false);
      expect(classOneQuiz(topic.id, "mz").some((question) => question.kind === "scene")).toBe(false);
      expect(classOneQuiz(topic.id, "mz").some((question) => question.kind === "meaning")).toBe(false);
    }
  });
});
