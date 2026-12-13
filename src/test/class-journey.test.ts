import { beforeEach, describe, expect, it } from "vitest";
import { teacherDurationMs, teacherPassed, voiceExamPassed, TEACHER_DAILY_LIMIT } from "@/lib/class-journey";
import { exerciseActivities, examActivities } from "@/lib/assessment-content";
import { LEVELS } from "@/lib/content";
import { DEFAULT, replaceProgress, checkpointDone, markCheckpoint, markExamPhase, readProgress, topicUnlocked } from "@/lib/progress";
beforeEach(() => { localStorage.clear(); replaceProgress({ ...DEFAULT, words: {}, topicsDone: [], examsPassed: [] }); });
describe("mandatory class journey", () => {
  it.each([[1,3],[2,3],[3,4],[5,4],[6,5],[7,5],[8,6],[10,6],[11,7],[12,7],[13,8],[16,8]])("class %i teacher lasts %i minutes", (n, minutes) => expect(teacherDurationMs(n)).toBe(minutes * 60000));
  it("teacher repeats last two minutes", () => expect(teacherDurationMs(16,true)).toBe(120000));
  it("teacher needs 70 percent", () => { expect(teacherPassed(69)).toBe(false); expect(teacherPassed(70)).toBe(true); });
  it("teacher allows at most two daily conversations per class", () => expect(TEACHER_DAILY_LIMIT).toBe(2));
  it("voice exam requires 85 percent, not 100", () => { expect(voiceExamPassed(84)).toBe(false); expect(voiceExamPassed(85)).toBe(true); });
  it.each(Array.from({length:16},(_,i)=>i+1))("both exercises exist in class %i and use its own themes", n => {
    const themes = new Set(LEVELS.filter(l=>l.n===n || l.n===n-1).flatMap(l=>l.topics.map(t=>t.id)));
    for (const part of ["meio","final"] as const) {
      const activities = exerciseActivities(n,part,"mz");
      expect(activities).toHaveLength(20);
      expect(activities.every(a=>a.topics.every(id=>themes.has(id)))).toBe(true);
      expect(activities.some(a=>a.kind==="gap")).toBe(true);
    }
    expect(exerciseActivities(n,"final","mz").some(a=>!!a.passage)).toBe(true);
  });
  it.each(Array.from({length:16},(_,i)=>i+1))("class %i rejects 84 percent and accepts 85 percent", n => {
    markCheckpoint(n,"final",{correct:84,total:100,answered:100}); expect(checkpointDone(readProgress(),n,"final")).toBe(false);
    markCheckpoint(n,"final",{correct:85,total:100,answered:100}); expect(checkpointDone(readProgress(),n,"final")).toBe(true);
  });
  it("legacy checkpoint markers no longer bypass a new exercise", () => expect(checkpointDone({...DEFAULT,checkpoints:["12-final"]},12,"final")).toBe(false));
  it("second-half themes require Exercise 1 in class 2 too", () => {
    const topics=LEVELS.find(l=>l.n===2)?.topics; if(!topics) throw new Error("Missing class 2");
    const half=Math.ceil(topics.length/2), next=topics[half]; if(!next) throw new Error("Missing next theme");
    const p={...DEFAULT, profile:{reason:"",dailyMinutes:10,level:"c2"},topicsDone:topics.slice(0,half).map(t=>t.id)};
    expect(topicUnlocked(p,next.id)).toBe(false);
    expect(topicUnlocked({...p,exerciseResults:{"2-meio":{correct:17,total:20,answered:20}}},next.id)).toBe(true);
  });
  it("three passed phases complete a non-defense class", () => { for(const phase of [1,2,3]) markExamPhase(2,phase,{correct:17,total:20,answered:20}); expect(readProgress().examsPassed).toContain(2); });
  it.each(Array.from({length:16},(_,i)=>i+1))("all three serious exam phases exist in class %i", n => { for (const phase of [1,2,3] as const) expect(examActivities(n,phase,"mz")).toHaveLength(20); });
  it("advanced gaps have no answer choices", () => expect(exerciseActivities(16,"final","mz").filter(a=>a.kind==="gap").every(a=>!a.options)).toBe(true));
});