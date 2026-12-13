import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { accountNotification, dailyTopicCount, localParts, scheduledNotifications, type NotificationCandidate } from "@/lib/notifications";
import { DEFAULT, type Progress } from "@/lib/progress";

const NOW = new Date("2026-12-14T16:00:00Z"); // 18:00 in Maputo.
function progress(patch: Partial<Progress> = {}): Progress { return { ...DEFAULT, ...patch }; }
function candidate(patch: Partial<NotificationCandidate> = {}): NotificationCandidate {
  return {
    userId: "learner", name: "Ana Maria", country: "MZ", createdAt: "2026-12-01T08:00:00Z", timezone: "Africa/Maputo", preferredHour: 18,
    studyReminders: true, sales: true, account: true, lastActivityAt: "2026-12-14T15:00:00Z", progressUpdatedAt: null,
    progress: progress({ topicDays: { "2026-12-14": ["1.1"] } }), paidPlan: "free", planExpiresAt: null, trial: null,
    launchOfferExpiresAt: null, paymentCheckoutAt: null, latestPaymentAt: null, recentLogs: [], ...patch,
  };
}

describe("background notification policy", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(NOW); });
  afterEach(() => { vi.useRealTimers(); });

  it("never sends before 08:00 or after the local evening window", () => {
    expect(scheduledNotifications(candidate(), new Date("2026-12-14T05:30:00Z"))).toEqual([]); // 07:30
    expect(scheduledNotifications(candidate(), new Date("2026-12-14T20:00:00Z"))).toEqual([]); // 22:00
  });

  it("allows at most one study or sales choice on the same local day", () => {
    const items = scheduledNotifications(candidate({ recentLogs: [{ kind: "daily_goal", dedupeKey: "daily_goal:2026-12-14", sentAt: NOW.toISOString() }] }));
    expect(items).toEqual([]);
  });

  it("prioritizes a trial ending over absence, sales funnel and daily goal", () => {
    const items = scheduledNotifications(candidate({
      lastActivityAt: "2026-12-12T16:00:00Z",
      trial: { started_at: "2026-12-10T16:00:00Z", expires_at: "2026-12-16T16:00:00Z", last_progress_at: "2026-12-12T16:00:00Z", revoked_at: null },
      launchOfferExpiresAt: "2026-12-14T18:00:00Z",
    }));
    expect(items.map(item => item.kind)).toEqual(["trial_ending_2d"]);
  });

  it("prioritizes the Mozambique promotion over absence and uses its real TTL", () => {
    const items = scheduledNotifications(candidate({ lastActivityAt: "2026-12-12T16:00:00Z", launchOfferExpiresAt: "2026-12-14T18:30:00Z" }));
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ kind: "promo_mz_3h", ttl: 9000, url: "/planos" });
    expect(items[0]?.body).toContain("150 MT");
    expect(items[0]?.body).toContain("197 MT");
  });

  it("stops every sales notification as soon as the learner has an active paid plan", () => {
    const items = scheduledNotifications(candidate({ paidPlan: "basic", planExpiresAt: "2027-03-14T16:00:00Z", launchOfferExpiresAt: "2026-12-14T18:00:00Z" }));
    expect(items).toHaveLength(1);
    expect(items[0]?.category).toBe("study");
    expect(items[0]?.kind).toBe("daily_goal");
  });

  it("restarts absence counting after the learner returns and uses the latest synced activity", () => {
    const items = scheduledNotifications(candidate({ sales: false, lastActivityAt: "2026-12-10T16:00:00Z", progressUpdatedAt: NOW.toISOString() }));
    expect(items.map(item => item.kind)).toEqual(["daily_goal"]);
    expect(items.some(item => item.kind.startsWith("away_"))).toBe(false);
  });

  it("does not select a notification whose dedupe key already exists", () => {
    const items = scheduledNotifications(candidate({ recentLogs: [{ kind: "daily_goal", dedupeKey: "daily_goal:2026-12-14", sentAt: NOW.toISOString() }] }));
    expect(items).toEqual([]);
  });

  it("keeps paid plans primary after the free first lesson", () => {
    const items = scheduledNotifications(candidate({ progress: progress({ topicsDone: ["1.1"], words: { hello: { correct: 1, wrong: 0, streak: 1, status: "green" } } }) }));
    expect(items[0]).toMatchObject({ kind: "first_lesson_done", category: "sales", url: "/planos" });
    expect(items[0]?.body).toContain("Básico");
    expect(items[0]?.body).not.toContain("Plano Gratuito");
  });

  it("limits review reminders to two per week", () => {
    const words = Object.fromEntries(Array.from({ length: 5 }, (_, index) => [`w${index}`, { correct: 1, wrong: 1, streak: 0, status: "red" as const, due: "2026-12-14" }]));
    const recentLogs = [
      { kind: "review_due", dedupeKey: "review_due:2026-12-12", sentAt: "2026-12-12T16:00:00Z" },
      { kind: "review_due", dedupeKey: "review_due:2026-12-13", sentAt: "2026-12-13T16:00:00Z" },
    ];
    const items = scheduledNotifications(candidate({ sales: false, progress: progress({ words }), recentLogs }));
    expect(items.some(item => item.kind === "review_due")).toBe(false);
    expect(items.map(item => item.kind)).toEqual(["daily_goal"]);
  });

  it("sends account renewal independently of the daily study/sale limit", () => {
    const items = scheduledNotifications(candidate({ paidPlan: "advanced", planExpiresAt: "2026-12-21T16:00:00Z", recentLogs: [{ kind: "daily_goal", dedupeKey: "daily_goal:2026-12-14", sentAt: NOW.toISOString() }] }));
    expect(items.map(item => item.kind)).toEqual(["plan_renewal_7d"]);
    expect(items[0]?.category).toBe("account");
  });

  it("gives account payment notices a three-day TTL", () => {
    expect(accountNotification(candidate(), "payment_approved", "payment_approved:abc", { plano: "Básico", lilas: 10 }, NOW, 0).ttl).toBe(259200);
  });

  it("uses three variants and personalizes the learner name", () => {
    const bodies = [0, 0.34, 0.67].map(random => scheduledNotifications(candidate(), NOW, () => random)[0]?.body);
    expect(new Set(bodies).size).toBe(3);
    for (const body of bodies) expect(body).toContain("Ana");
  });

  it("counts synced per-day topics for the two-topic goal", () => {
    expect(dailyTopicCount(progress({ topicDays: { "2026-12-14": ["1.1", "1.2", "1.2"] } }), "2026-12-14")).toBe(2);
  });

  it("uses local calendar dates rather than UTC for quiet hours and goals", () => {
    expect(localParts(new Date("2026-12-14T22:30:00Z"), "Africa/Maputo").day).toBe("2026-12-15");
    expect(localParts(new Date("2026-12-14T22:30:00Z"), "America/Sao_Paulo").day).toBe("2026-12-14");
  });
});
