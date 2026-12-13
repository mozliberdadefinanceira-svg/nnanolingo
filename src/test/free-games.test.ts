import { describe, expect, it } from "vitest";
import { completeReading, FREE_GAME_DEFAULT, meaningPassed, readingPassed, readingScore } from "@/lib/free-games";
import { READING_ITEMS } from "@/lib/game-content";

describe("free reading game", () => {
  it("scores correct reading highly and unrelated reading low", () => {
    expect(readingScore("Good morning my friend", "Good morning my friend")).toBe(10);
    expect(readingScore("banana computer", "Good morning my friend")).toBeLessThan(7);
  });
  it("only passes a correct enough reading", () => {
    expect(readingPassed(7)).toBe(true);
    expect(readingPassed(6)).toBe(false);
  });
  it("requires meaning before unlocking the next level", () => {
    const state = completeReading(FREE_GAME_DEFAULT, "r1", 1, 8);
    expect(state.readingUnlocked).toBe(2);
    expect(state.readingCompleted).toEqual(["r1"]);
    expect(FREE_GAME_DEFAULT.readingUnlocked).toBe(1);
  });
  it("accepts a natural Portuguese meaning with the important words", () => {
    expect(meaningPassed("Olá, água, livro e sorriso", ["ola agua livro sorriso"])).toBe(true);
    expect(meaningPassed("não sei", ["ola agua livro sorriso"])).toBe(false);
  });
  it("moves from words to long stories and keeps advanced interpretation free", () => {
    expect(READING_ITEMS[0]?.text.split(" ").length).toBeLessThan(10);
    expect(READING_ITEMS.at(-1)?.minutes).toBe(10);
    expect(READING_ITEMS.filter((item) => item.level >= 9).every((item) => item.accepted.length === 0)).toBe(true);
  });
});
