import { describe, expect, it } from "vitest";
import { applyAnswer, confirmationPassed, levelUnlocked, nextLearningTopic, topicUnlocked, DEFAULT, type Progress } from "@/lib/progress";
import { isMatch } from "@/lib/speech";

describe("mastery rules", () => {
  it("a wrong answer sends the word to the red queue", () => {
    expect(applyAnswer({ correct: 3, wrong: 0, streak: 3, status: "green" }, false, false).status).toBe("red");
  });
  it("two unaided correct answers in a row make a word mastered", () => {
    expect(applyAnswer(applyAnswer(undefined, true, false), true, false).status).toBe("green");
  });
  it("answers given with help never count as mastered", () => {
    expect(applyAnswer({ correct: 5, wrong: 0, streak: 1, status: "yellow" }, true, true).status).toBe("yellow");
  });
  it("level 2 stays locked until the Class 1 defense is passed", () => {
    expect(levelUnlocked(DEFAULT, 2)).toBe(false);
    expect(levelUnlocked({ ...DEFAULT, defensesPassed: [1] }, 2)).toBe(true);
  });
  it("each welcome choice positions the main learning button at its chosen lesson", () => {
    const at = (level: string): Progress => ({ ...DEFAULT, profile: { reason: "", dailyMinutes: 10, level } });
    expect(nextLearningTopic(at("zero"))?.id).toBe("1.1");
    expect(nextLearningTopic(at("pouco"))?.id).toBe("1.1");
    expect(nextLearningTopic(at("basico"))?.id).toBe("2.1");
    expect(nextLearningTopic(at("conversa"))?.id).toBe("4.1");
  });
  it("earlier lessons open for consultation without becoming completed", () => {
    const p: Progress = { ...DEFAULT, profile: { reason: "", dailyMinutes: 10, level: "conversa" } };
    expect(topicUnlocked(p, "1.1")).toBe(true);
    expect(topicUnlocked(p, "2.6")).toBe(true);
    expect(topicUnlocked(p, "3.6")).toBe(true);
    expect(topicUnlocked(p, "4.1")).toBe(true);
    expect(p.topicsDone).toEqual([]);
    expect(topicUnlocked(p, "4.2")).toBe(false);
  });
  it("finishing theme 5 still requires the complete first exercise", () => {
    const p: Progress = { ...DEFAULT, topicsDone: ["1.1","1.2","1.3","1.4","1.5"], profile: { reason: "", dailyMinutes: 10, level: "pouco" } };
    expect(nextLearningTopic(p)).toBeUndefined();
    expect(nextLearningTopic({...p,exerciseResults:{"1-meio":{correct:17,total:20,answered:20}}})?.id).toBe("1.6");
  });
  it("voice matching ignores accents and case", () => {
    expect(isMatch(["ate amanha"], ["Até amanhã"])).toBe(true);
    expect(isMatch(["boa tarde"], ["Bom dia"])).toBe(false);
  });
  it("unlocks after confirmation only with 100% and no hesitation", () => {
    expect(confirmationPassed({ correct: 4, total: 4, struggledIds: [] })).toBe(true);
    expect(confirmationPassed({ correct: 3, total: 4, struggledIds: [] })).toBe(false);
    expect(confirmationPassed({ correct: 4, total: 4, struggledIds: ["hello"] })).toBe(false);
  });
});
