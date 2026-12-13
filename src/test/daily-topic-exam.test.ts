import { describe, expect, it } from "vitest";
import { LEVELS } from "@/lib/content";
import { topicExamPassed } from "@/lib/certification";
import { dailyExerciseWords, DEFAULT, learnedExerciseWords, topicUnlocked, type Progress } from "@/lib/progress";

const first = LEVELS[0]?.topics[0]?.words[0];
const later = LEVELS.flatMap((level) => level.topics).flatMap((topic) => topic.words).find((word) => word.id !== first?.id);
if (!first || !later) throw new Error("Curriculum words missing");

describe("daily exercises", () => {
  it("offers no exercise before the learner has learned anything", () => {
    expect(learnedExerciseWords(DEFAULT)).toEqual([]);
    expect(dailyExerciseWords(DEFAULT, "2026-12-12")).toEqual([]);
  });

  it("uses only words already met, never an unlearned starter fallback", () => {
    const p: Progress = { ...DEFAULT, words: { [first.id]: { correct: 1, wrong: 0, streak: 1, status: "yellow" } } };
    expect(learnedExerciseWords(p).map((word) => word.id)).toEqual([first.id]);
    expect(dailyExerciseWords(p, "2026-12-12").map((word) => word.id)).toEqual([first.id]);
  });

  it("includes completed-theme words and keeps the same daily selection", () => {
    const topic = LEVELS[0]?.topics[0];
    if (!topic) throw new Error("Topic missing");
    const p: Progress = { ...DEFAULT, topicsDone: [topic.id] };
    expect(dailyExerciseWords(p, "2026-12-12")).toEqual(dailyExerciseWords(p, "2026-12-12"));
    expect(dailyExerciseWords(p, "2026-12-12").every((word) => topic.words.some((known) => known.id === word.id))).toBe(true);
  });
});

describe("end-of-topic exam", () => {
  it("passes exactly 85 percent", () => {
    expect(topicExamPassed({ correct: 85, total: 100 })).toBe(true);
  });
  it("fails 84 percent", () => {
    expect(topicExamPassed({ correct: 84, total: 100 })).toBe(false);
  });
  it("keeps the next topic closed while the current topic is not passed and recorded", () => {
    expect(topicUnlocked(DEFAULT, "1.2")).toBe(false);
    expect(topicUnlocked({ ...DEFAULT, topicsDone: ["1.1"] }, "1.2")).toBe(true);
  });
});
