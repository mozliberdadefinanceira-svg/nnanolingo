import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const work = mkdtempSync(join(tmpdir(), "sulafat-plan-"));
const output = join(work, "plan.json");
const summary = JSON.parse(execFileSync("bun", ["scripts/export-classes-two-seven-sulafat-plan.ts", output], { encoding: "utf8" })) as { classes: { class: number; lessons: number }[]; total: number; newRecordings: number };
const plan = JSON.parse(readFileSync(output, "utf8")) as { text: string; lang: string; keys: string[]; topics: string[]; existingUrl?: string }[];
afterAll(() => rmSync(work, { recursive: true, force: true }));

describe("requested Sulafat recording range", () => {
  it("includes every lesson of Classes 2–7 and no other class", () => {
    expect(summary.classes).toEqual([{ class: 2, lessons: 16 }, { class: 3, lessons: 24 }, { class: 4, lessons: 21 }, { class: 5, lessons: 20 }, { class: 6, lessons: 28 }, { class: 7, lessons: 39 }]);
    const topics = new Set(plan.flatMap(entry => entry.topics));
    expect(topics.size).toBe(148);
    expect([...topics].every(topic => /^[2-7]\.\d+$/.test(topic))).toBe(true);
  });
  it("keeps both Portuguese locale keys without recording identical text twice", () => {
    const house = plan.find(entry => entry.text === "Casa" && entry.lang.startsWith("pt"));
    expect(house?.keys).toContain(JSON.stringify([["Casa", "pt-PT"]]));
    expect(house?.keys).toContain(JSON.stringify([["Casa", "pt-BR"]]));
    expect(plan.filter(entry => entry.text === "Casa" && entry.lang.startsWith("pt"))).toHaveLength(1);
  });
  it("reuses existing Sulafat rather than requesting every recording again", () => {
    expect(plan.some(entry => entry.existingUrl)).toBe(true);
    expect(summary.newRecordings).toBeLessThan(summary.total);
    expect(plan.some(entry => entry.text === "House" && entry.topics.includes("2.1"))).toBe(true);
    expect(plan.some(entry => entry.topics.includes("7.39"))).toBe(true);
  });
});