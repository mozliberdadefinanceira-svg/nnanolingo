import { beforeEach, describe, expect, it } from "vitest";
import { PLAN_BENEFITS, planAllows, planExpiry, startTopicId } from "@/lib/plans";
import { freeTrialActive, freeTrialAllows, freeTrialSchema } from "@/lib/free-trial";
import { activateLocalAccount } from "@/lib/local-account";
import { DEFAULT, readProgress, replaceProgress, applyAnswer, reviewIds } from "@/lib/progress";
import { recoverWord, recordRecovery, recoveryWords } from "@/lib/practice-recovery";
import { PRACTICE_WORDS, CONJUGATIONS } from "@/lib/practice-supplement";
import { mergeProgress } from "@/lib/account";
import { dailyPrice } from "@/lib/sales";
const now = Date.parse("2026-12-12T12:00:00Z");
const trial={class_number:3,expires_at:"2026-12-17T12:00:00Z",last_progress_at:"2026-12-12T12:00:00Z",revoked_at:null,revocation_reason:""};
beforeEach(()=>{localStorage.clear();activateLocalAccount("recovery-test");replaceProgress(DEFAULT);});
describe("paid plan rules",()=>{
 it("Basic gives 3 months and 10 Lilas; Advanced 6 months and 30",()=>{expect(PLAN_BENEFITS.basic).toEqual({months:3,lilas:10});expect(PLAN_BENEFITS.advanced).toEqual({months:6,lilas:30});});
 it("both paid plans open all classes",()=>{expect(planAllows("basic","16.1")).toBe(true);expect(planAllows("advanced","1.2")).toBe(true);});
 it("advanced term lasts 6 months",()=>expect(planExpiry(new Date("2026-01-15T00:00:00Z"),"advanced").toISOString()).toBe("2026-07-15T00:00:00.000Z"));
 it("clamps end-of-month terms instead of spilling into another month",()=>expect(planExpiry(new Date("2026-01-31T00:00:00Z"),"basic").toISOString()).toBe("2026-04-30T00:00:00.000Z"));
 it("uses six-month denominator for Advanced daily price",()=>expect(dailyPrice("180",6)).toBe(1));
 it("selected class's first lesson is free, never second",()=>{expect(startTopicId("c4")).toBe("4.1");expect(planAllows("free","4.1","c4")).toBe(true);expect(planAllows("free","4.2","c4")).toBe(false);});
});
describe("five-day trial",()=>{
 it("requires WhatsApp to activate",()=>{expect(freeTrialSchema.safeParse({classNumber:3,whatsapp:""}).success).toBe(false);expect(freeTrialSchema.safeParse({classNumber:3,whatsapp:"+258841234567"}).success).toBe(true);});
 it("allows only its class",()=>{expect(freeTrialAllows(trial,"3.2",now)).toBe(true);expect(freeTrialAllows(trial,"4.1",now)).toBe(false);});
 it("one missed day does not revoke",()=>expect(freeTrialActive(trial,now+86400000)).toBe(true));
 it("two days without qualifying advancement closes access",()=>expect(freeTrialActive(trial,now+2*86400000)).toBe(false));
 it("expires at five days even if progress was recent",()=>expect(freeTrialActive({...trial,last_progress_at:"2026-12-17T11:00:00Z"},now+5*86400000)).toBe(false));
 it("revocation is final",()=>expect(freeTrialActive({...trial,revoked_at:"2026-12-12T12:00:00Z"},now)).toBe(false));
});
describe("mistake recovery",()=>{
 it("a missed short word appears in Exercises",()=>{const w=PRACTICE_WORDS.find(w=>w.en==="of")!;recoverWord(w);expect(recoveryWords(readProgress()).map(w=>w.en)).toContain("of");});
 it("helped recovery stays visible until independent mastery",()=>{const w=PRACTICE_WORDS[0]!;recoverWord(w);recoverWord(w,true,true);expect(recoveryWords(readProgress()).some(x=>x.id===w.id)).toBe(true);});
 it("failed reading is a separate passage item, not invented vocabulary",()=>{recordRecovery({id:"read-test",en:"We study every day.",pt:"Estudamos todos os dias.",help:"Lê por partes.",kind:"reading"});expect(readProgress().recoveryItems?.["read-test"]?.kind).toBe("reading");expect(recoveryWords(readProgress())[0]?.id).toBe("read-test");});
 it("more frequent mistakes come first",()=>{const a=applyAnswer(undefined,false,false,"2026-12-12"),b=applyAnswer(a,false,false,"2026-12-12");expect(reviewIds({...DEFAULT,words:{once:a,twice:b}})).toEqual(["twice","once"]);});
 it("clean successes move mistakes toward mastery",()=>{const miss=applyAnswer(undefined,false,false,"2026-12-12");const first=applyAnswer(miss,true,false,"2026-12-12");expect(applyAnswer(first,true,false,"2026-12-12").status).toBe("green");});
 it("recovery items survive account progress merge",()=>{const item={id:"r",en:"the",pt:"o",help:"artigo",kind:"word" as const,updatedAt:"2026-12-12"};expect(mergeProgress(DEFAULT,{recoveryItems:{r:item}}).recoveryItems?.['r']).toEqual(item);});
 it("conjugation failures use a stable item and preserve the teaching hint",()=>{const c=CONJUGATIONS.find(c=>c.answer==="has")!;recordRecovery({id:c.id,en:c.prompt.replace("___",c.answer),pt:c.meaning,help:c.help,kind:"conjugation"});expect(recoveryWords(readProgress())[0]?.note).toBe(c.help);});
});
