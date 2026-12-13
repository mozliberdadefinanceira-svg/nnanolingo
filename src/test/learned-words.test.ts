import { describe, it, expect } from "vitest";
import { learnedWords } from "@/lib/progress";
import { LEVELS } from "@/lib/content";

describe("learnedWords", () => {
  const t1 = LEVELS[0]!.topics[0]!;
  const t2 = LEVELS[0]!.topics[1]!;
  it("uses only words from completed lessons", () => {
    const ids = learnedWords({ words: {}, topicsDone: [t1.id] }).map((w) => w.id);
    expect(ids.sort()).toEqual(t1.words.map((w) => w.id).sort());
    expect(ids).not.toContain(t2.words[0]!.id);
  });
  it("includes words already practised", () => {
    const extra = t2.words[0]!;
    const ids = learnedWords({ words: { [extra.id]: { correct: 1, wrong: 0, streak: 1, status: "green" } }, topicsDone: [t1.id] }).map((w) => w.id);
    expect(ids).toContain(extra.id);
  });
});
