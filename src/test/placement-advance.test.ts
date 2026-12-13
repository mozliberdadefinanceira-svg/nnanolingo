import { describe, expect, it } from "vitest";
import { DEFAULT, advanceExamClass, advanceRetryAt, failAdvance, passAdvance, levelUnlocked, levelAccessible, type Progress } from "@/lib/progress";
import { placementStep, placedLevel, PLACEMENT_MAX_CLASS } from "@/lib/placement";
import { comingSoon } from "@/lib/level-bands";

const placed = (n: number): Progress => ({ ...DEFAULT, profile: { reason: "", dailyMinutes: 10, level: placedLevel(n), placedAt: "2026-12-11T00:00:00Z" } });

describe("advance exam", () => {
  it("is offered for the current class and opens the next one when passed", () => {
    const p = placed(5);
    expect(advanceExamClass(p)).toBe(5);
    const after = passAdvance(p, 5);
    expect(levelUnlocked(after, 6)).toBe(true);
  });
  it("waits 24 hours after a fail", () => {
    const now = Date.parse("2026-12-11T10:00:00Z");
    const failed = failAdvance(placed(5), 5, new Date(now));
    expect(advanceRetryAt(failed, 5, now + 23 * 3600e3)).not.toBeNull();
    expect(advanceRetryAt(failed, 5, now + 24 * 3600e3 + 1)).toBeNull();
    expect(levelUnlocked(failed, 6)).toBe(false);
  });
  it("never skips a defense into B1/B2 or the Class 2 defense", () => {
    expect(advanceExamClass(placed(12))).toBeNull();
    expect(advanceExamClass(placed(16))).toBeNull();
    expect(advanceExamClass(DEFAULT)).toBeNull();
  });
});

describe("C1/C2 coming soon", () => {
  it("stays closed for learners", () => {
    expect(comingSoon(17)).toBe(true);
    expect(levelAccessible(passAdvance(placed(16), 16), 17)).toBe(false);
  });
});

describe("placement test", () => {
  it("climbs while answers are right and never goes beyond B2", () => {
    const answers = Array.from({ length: 16 }, (_, i) => [{ level: i + 1, ok: true }, { level: i + 1, ok: true }]).flat();
    const step = placementStep({ start: 2, answers: answers.slice(0, 30) });
    expect(step.done ? step.result : 0).toBeLessThanOrEqual(PLACEMENT_MAX_CLASS);
  });
  it("starts where the learner gets stuck", () => {
    const step = placementStep({ start: 2, answers: [{ level: 2, ok: true }, { level: 2, ok: true }, { level: 4, ok: false }, { level: 4, ok: false }, { level: 3, ok: true }, { level: 3, ok: true }] });
    expect(step).toEqual({ done: true, result: 4 });
  });
});
