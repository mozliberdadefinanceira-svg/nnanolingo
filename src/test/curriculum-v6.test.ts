import { describe, expect, it } from "vitest";
import { LEVELS } from "@/lib/content";
import { NEW_CLASSES } from "@/lib/lessons";
import { classOneBlocks, classOneQuiz, classOneQuizRequired, guidedCombos, isGuidedTopic, usesApprovedFlow } from "@/lib/class-one-lessons";

const lessons = NEW_CLASSES.flatMap((spec) => spec.lessons.map((lesson) => ({ spec, lesson })));
const BRITISH = /\b(colour|centre|grey|trousers|favourite|travelled|neighbour|theatre|organise|realise|programme|lorry|flat|mobile phone|petrol|holiday)\b/i;

describe("curriculum v6 (Classes 2–24)", () => {
  it("replaces the old lessons of each new class and keeps Class 1 untouched", () => {
    for (const spec of NEW_CLASSES) {
      const level = LEVELS.find((item) => item.n === spec.n);
      expect(level?.topics.map((topic) => topic.id)).toEqual(spec.lessons.map((lesson) => lesson.id));
    }
    expect(LEVELS[0]?.topics).toHaveLength(10);
  });

  it("numbers lessons in order inside each class", () => {
    for (const spec of NEW_CLASSES) {
      spec.lessons.forEach((lesson, index) => expect(lesson.id).toBe(`${spec.n}.${index + 1}`));
    }
  });

  it.each(lessons.map(({ spec, lesson }) => [lesson.id, spec.n, lesson] as const))("%s follows the lesson rules", (_id, n, lesson) => {
    // At most six new items; a full conjugation (7 persons) counts as one structure.
    expect(lesson.items.length).toBeGreaterThan(0);
    expect(lesson.items.length).toBeLessThanOrEqual(lesson.id === "7.4" ? 17 : 7);
    if (lesson.id === "7.4") expect(lesson.items.length).toBe(17);
    // Passage words: up to 3 in Classes 2–7, up to 5 in Classes 8–12, no fixed number from Class 13.
    expect((lesson.passage ?? []).length).toBeLessThanOrEqual(n <= 7 ? 3 : n <= 12 ? 5 : Infinity);
    expect(lesson.combos.length).toBeGreaterThanOrEqual(2);
    expect(lesson.combos.some(([, , direction]) => direction === "en-pt")).toBe(true);
    expect(lesson.combos.some(([, , direction]) => direction === "pt-en")).toBe(true);
    expect(lesson.talk.length).toBeGreaterThanOrEqual(2);
    const english = [
      ...lesson.items.flatMap((item) => [item.en, item.ex?.[0] ?? ""]),
      ...lesson.combos.map(([en]) => en),
      ...lesson.talk.map(([en]) => en),
    ].join(" ");
    expect(english).not.toMatch(BRITISH);
  });

  it("keeps item ids unique across the whole path", () => {
    const ids = LEVELS.flatMap((level) => level.topics.flatMap((topic) => topic.words.map((word) => word.id)));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("uses the approved Class 1 classroom for every new lesson", () => {
    for (const { lesson } of lessons) {
      expect(isGuidedTopic(lesson.id)).toBe(true);
      expect(usesApprovedFlow(lesson.id)).toBe(true);
      expect(classOneBlocks(lesson.id, "mz").length).toBeGreaterThan(lesson.items.length);
      expect(guidedCombos(lesson.id)).toHaveLength(lesson.combos.length);
    }
  });

  it("assesses every item and combination, passing at 85%", () => {
    const quiz = classOneQuiz("2.1", "mz");
    expect(quiz).toHaveLength(6 + 2);
    expect(classOneQuizRequired(quiz.length)).toBe(7);
    expect(quiz.filter((question) => question.promptLang === "en").length).toBeGreaterThan(0);
    expect(quiz.filter((question) => question.promptLang === "pt").length).toBeGreaterThan(0);
  });

  it("never assesses passage words", () => {
    for (const { lesson } of lessons) {
      const prompts = classOneQuiz(lesson.id, "mz").map((question) => question.english?.toLowerCase());
      for (const [en] of lesson.passage ?? []) expect(prompts).not.toContain(en.toLowerCase());
    }
  });

  it("accepts each listed meaning on its own (Quarto, divisão)", () => {
    const room = classOneQuiz("2.1", "mz").find((question) => question.english === "Room");
    if (room?.promptLang === "en") expect(room.accepted).toEqual(expect.arrayContaining(["Quarto", "divisão"]));
  });
});
