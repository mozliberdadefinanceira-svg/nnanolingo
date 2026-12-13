import { describe, expect, it } from "vitest";
import { NEW_CLASSES, NEW_LEVELS, newLesson } from "@/lib/lessons";
import { classOneQuiz, classOneQuizRequired, usesApprovedFlow } from "@/lib/class-one-lessons";
import { requiredPlan } from "@/lib/plans";

// Counts map only to v6 themes, their listed subdivisions, complementaries and final conversation.
// 16: 1,2,3,4.1,4.2,5.1,5.2,6,complementary,final.
// 17/18/21/23: one lesson per theme, followed by the document's final conversation.
// 19: prefixes, complementary suffixes, 2.1–2.3,3–6,7.1–7.6,final.
// 20: report/proposal/review,2–5,6.1–6.2,final.
// 22: 1,2.1–2.2,3.1–3.3,4,5,6 (two groups to stay under six items),final.
// 24: four themes and the final conversation; not a replacement for a C2 exam.
const counts = [[16, 10], [17, 8], [18, 7], [19, 16], [20, 10], [21, 7], [22, 11], [23, 7], [24, 5]] as const;

describe("v6 advanced curriculum scope", () => {
  it("enables exactly the nine requested remaining classes", () => {
    expect(NEW_CLASSES.filter((spec) => spec.n >= 16).map((spec) => spec.n)).toEqual(counts.map(([n]) => n));
  });

  it.each(counts)("class %i contains only its %i mapped curriculum lessons", (n, count) => {
    const spec = NEW_CLASSES.find((item) => item.n === n);
    expect(spec?.lessons.map((lesson) => lesson.id)).toEqual(Array.from({ length: count }, (_, index) => `${n}.${index + 1}`));
    expect(NEW_LEVELS.find((level) => level.n === n)?.topics).toHaveLength(count);
    expect(newLesson(`${n}.${count + 1}`)).toBeUndefined();
  });

  it("never exceeds six new items and retains the approved unaided 85% quiz", () => {
    for (const spec of NEW_CLASSES.filter((item) => item.n >= 16)) for (const lesson of spec.lessons) {
      expect(lesson.items.length, lesson.id).toBeLessThanOrEqual(6);
      expect(usesApprovedFlow(lesson.id), lesson.id).toBe(true);
      const quiz = classOneQuiz(lesson.id, "mz");
      expect(quiz.length, lesson.id).toBe(lesson.items.length + lesson.combos.length);
      expect(classOneQuizRequired(quiz.length)).toBe(Math.ceil(quiz.length * 0.85));
      expect(quiz.every((question) => question.accepted.length > 0), lesson.id).toBe(true);
    }
  });

  it("requires a paid plan for all new classes, with both paid plans granting access", () => {
    for (const spec of NEW_CLASSES.filter((item) => item.n >= 16)) for (const lesson of spec.lessons) {
      expect(requiredPlan(lesson.id)).toBe("basic");
    }
  });

  it("keeps the owner-approved American form lesson", () => {
    expect(newLesson("8.14")).toBeDefined();
  });
});