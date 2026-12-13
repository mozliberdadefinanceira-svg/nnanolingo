import { describe, expect, it } from "vitest";
import { grantedLesson, grantSchema, manualPaymentSchema, manualSplit, whatsappNumber, studentWhatsAppLink } from "@/lib/student-controls";
import { DEFAULT, dailyLearningWords, learnedWords, learnedSentences } from "@/lib/progress";
import { LEVELS } from "@/lib/content";
import { studentActivity, studentSchema } from "@/lib/admin";
import { topicPosition } from "@/lib/plans";

describe("chosen starting content", () => {
  it("keeps a new advanced learner in the chosen class even with old beginner practice", () => {
    const old = LEVELS.find(l => l.n === 1)?.topics[0]?.words ?? [];
    const p = { ...DEFAULT, profile: { level: "conversa", reason: "", dailyMinutes: 10 }, words: Object.fromEntries(old.map(w => [w.id, { correct: 1, wrong: 0, streak: 1, status: "green" as const }])) };
    const selected = LEVELS.find(l => l.n === 4)?.topics[0]?.words ?? [];
    expect(selected.length).toBeGreaterThan(0);
    expect(learnedWords(p).map(w => w.id)).toEqual(selected.map(w => w.id));
  });
  it.each([["basico", "2.1"], ["conversa", "4.1"], ["pouco", "1.1"]])("starts games at %s without class-one fallback", (level, id) => {
    const p = { ...DEFAULT, profile: { level, reason: "", dailyMinutes: 10 } };
    const topic = LEVELS.flatMap(l => l.topics).find(t => t.id === id);
    if (!topic) throw new Error("Missing topic");
    expect(learnedWords(p).map(w => w.id)).toEqual(topic.words.map(w => w.id));
    expect(dailyLearningWords(p, "2026-12-01").every(w => topic.words.some(t => t.id === w.id))).toBe(true);
    expect(learnedSentences(p)).toContain(topic.combos?.[0]?.en ?? topic.words.find(w => w.en.includes(" "))?.en);
  });
});
describe("WhatsApp contact", () => {
  it("prepares Mozambique numbers with +258", () => expect(whatsappNumber("841234567", "MZ")).toBe("+258841234567"));
  it("allows a changed Brazilian country prefix", () => expect(whatsappNumber("11912345678", "BR")).toBe("+5511912345678"));
  it("requires a complete number", () => expect(whatsappNumber("8412", "MZ")).toBeNull());
  it("opens the saved number with the administrator's edited message", () => expect(studentWhatsAppLink("+258841234567", "Olá, Ana!" )).toBe("https://wa.me/258841234567?text=Ol%C3%A1%2C%20Ana!"));
});
describe("negotiated payments", () => {
  it("splits 100 MT 50/50", () => expect(manualSplit(100, true)).toEqual({ partner: 50, platform: 50 }));
  it("splits 197 MT 50/50", () => expect(manualSplit(197, true)).toEqual({ partner: 98.5, platform: 98.5 }));
  it("leaves 100% with the platform when commission is disabled", () => expect(manualSplit(197, false)).toEqual({ partner: 0, platform: 197 }));
  it("does not manufacture commissions for direct students", () => expect(manualSplit(100, true, false)).toEqual({ partner: 0, platform: 100 }));
  it("accepts arbitrary positive negotiated amounts but not zero", () => {
    const payment = { userId: "e7831753-11cf-470f-8d17-e1ee79666610", key: "2ef7cb0b-f43b-4dc0-a173-9122f906f9c1", plan: "basic", amount: 123.45, commission: false };
    expect(manualPaymentSchema.safeParse(payment).success).toBe(true);
    expect(manualPaymentSchema.safeParse({ ...payment, amount: 0 }).success).toBe(false);
  });
});
describe("individual access", () => {
  it.each([7,30])("expires a %i-day general tasting at its deadline", days => {
    const now = Date.parse("2026-12-01T12:00:00Z"), expiry = now+days*86400000;
    const access = { temporaryExpiresAt: new Date(expiry).toISOString(), freeFrom: null, freeTo: null };
    expect(grantedLesson(access,"10.6",expiry-1)).toBe(true);
    expect(grantedLesson(access,"10.6",expiry)).toBe(false);
  });
  it("allows only the inclusive granted lesson range", () => {
    const access = { temporaryExpiresAt: null, freeFrom: topicPosition("4.2"), freeTo: topicPosition("4.4") };
    expect(grantedLesson(access,"4.2")).toBe(true); expect(grantedLesson(access,"4.4")).toBe(true);
    expect(grantedLesson(access,"4.1")).toBe(false); expect(grantedLesson(access,"4.5")).toBe(false);
  });
  it("rejects reversed lesson ranges", () => expect(grantSchema.safeParse({userId:"e7831753-11cf-470f-8d17-e1ee79666610",until:null,from:10,to:9}).success).toBe(false));
});
it("separates visits, study, topics, games and mission activity", () => {
  const s = studentSchema.parse({ id:"e7831753-11cf-470f-8d17-e1ee79666610",name:"Ana",country:"MZ",contact:"",createdAt:"2026-12-01T09:00:00Z",fullAccess:false,lastAccessAt:"2026-12-01T09:00:00Z",lastPracticeDay:"2026-12-01",progress:{topicsDone:["2.1"],gamePlayedAt:"2026-12-01T10:00:00Z",missionPlayedAt:"2026-12-01T10:05:00Z"} });
  expect(studentActivity(s,new Date("2026-12-01T12:00:00Z"),"Africa/Maputo")).toEqual({active:true,studiedToday:true,topics:1,games:"2026-12-01T10:00:00Z",mission:"2026-12-01T10:05:00Z"});
});