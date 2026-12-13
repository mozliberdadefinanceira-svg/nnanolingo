import { describe, expect, it } from "vitest";
import { ALL_WORDS, LEVELS, levelWords, topicLabel } from "@/lib/content";
import { DEFAULT, levelUnlocked } from "@/lib/progress";
import { NEW_LEVELS } from "@/lib/lessons";

describe("complete learning path", () => {
  it("has real content in every enabled lesson", () => {
    expect(LEVELS).toHaveLength(24);
    expect(LEVELS.flatMap((level) => level.topics)).toHaveLength(10 + NEW_LEVELS.reduce((sum, level) => sum + level.topics.length, 0));
    for (const level of LEVELS) {
      expect(level.goal.length).toBeGreaterThan(20);
      expect(level.topics).toHaveLength(NEW_LEVELS.find((item) => item.n === level.n)?.topics.length ?? (level.n === 1 ? 10 : 6));
      for (const topic of level.topics) {
        if (level.n === 1) expect(topic.words.length).toBeGreaterThanOrEqual(2); else if (NEW_LEVELS.some((item) => item.n === level.n)) expect(topic.words.length).toBeGreaterThan(0); else expect(topic.words).toHaveLength(6);
        for (const word of topic.words) {
          expect(word.en.trim().length).toBeGreaterThan(0);
          expect(word.pt.trim().length).toBeGreaterThan(0);
        }
      }
    }
  });

  it("keeps every saved-progress word id unique", () => {
    const ids = ALL_WORDS.map((word) => word.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(levelWords(1)).toHaveLength(51);
  });

  it("progresses from the home to precise B1 questions", () => {
    expect(levelWords(2).some((word) => word.en === "House")).toBe(true);
    expect(levelWords(8).some((word) => word.en === "I went")).toBe(true);
    expect(levelWords(12).some((word) => word.en === "Do you know where the bank is?")).toBe(true);
  });

  it("names themes without exposing dry numeric substep ids", () => {
    expect(topicLabel(LEVELS[0]!.topics[0]!)).toBe("Tema 1: Cumprimentos");
    expect(topicLabel(LEVELS[0]!.topics[0]!)).not.toContain("1.1");
  });

  it("keeps the final module locked until the ninth exam is passed", () => {
    expect(levelUnlocked(DEFAULT, 10)).toBe(false);
    expect(levelUnlocked({ ...DEFAULT, examsPassed: [9] }, 10)).toBe(true);
  });
});

import { EASY_SENTENCES, builderSentences } from "@/lib/content";
describe("sentence builder curve", () => {
  it("starts with 3 simple level-1 sentences", () => {
    const list = builderSentences();
    expect(list).toHaveLength(4);
    expect(EASY_SENTENCES).toContain("Nice to meet you");
    list.slice(0, 3).forEach((s) => expect(EASY_SENTENCES).toContain(s));
  });
});

describe("class one themes", () => {
  it("has the ten requested themes, each English item once and no plural vocês", () => {
    const one = LEVELS[0]!;
    expect(one.topics).toHaveLength(10);
    const en = one.topics.flatMap((t) => t.words.map((w) => w.en.toLowerCase()));
    expect(new Set(en).size).toBe(en.length);
    const this_ = one.topics[9]!.words.find((w) => w.en === "This")!;
    expect(this_.pt).toBe("Isto, este, esta");
    expect(one.topics.flatMap((t) => t.words).some((w) => /vocês/i.test(`${w.pt} ${w.br ?? ""}`))).toBe(false);
  });
});
