import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const mocks=vi.hoisted(()=>({ stream:vi.fn(), score:70, completed:true, writes:[] as Record<string,unknown>[] }));
vi.mock("@lovable.dev/ai-gateway",()=>({ streamResponse:mocks.stream, GatewayError:class extends Error {} }));
import { classVoiceSession } from "@/lib/class-voice-session.server";
type Attempt=Parameters<typeof classVoiceSession>[0];
const attempt:Attempt={id:"attempt",user_id:"test",class_number:2,mode:"teacher",status:"connecting",score:null,feedback:"",mistakes:[],review_completed_at:null,duration_ms:180000,created_at:"2026-12-12T00:00:00Z",expires_at:"2026-12-12T01:00:00Z",started_at:null,finished_at:null};
const admin={from:()=>{const b={update:(v:Record<string,unknown>)=>{mocks.writes.push(v);return b;},eq:()=>b,in:()=>b,select:()=>b,maybeSingle:async()=>({data:{id:"attempt"},error:null})};return b;}} as unknown as Parameters<typeof classVoiceSession>[1];
const corr={runID:"run",sessionID:"session",delegationID:"delegation"};
beforeEach(()=>{vi.useFakeTimers();vi.setSystemTime(new Date("2026-12-12T10:00:00Z"));mocks.writes=[];mocks.score=70;mocks.completed=true;mocks.stream.mockClear();mocks.stream.mockImplementation(async()=>({async *[Symbol.asyncIterator](){yield {type:"response.output_text.delta",delta:JSON.stringify({say:"What is in your house?",score:mocks.score,mistakes:[],feedback:"Revê o vocabulário.",complete:true})};if(mocks.completed)yield{type:"response.completed",response:{status:"completed"}};}}));});
afterEach(()=>vi.useRealTimers());
async function complete(score:number,mode:"teacher"|"exam_voice"="teacher"){
  mocks.score=score;const s=classVoiceSession({...attempt,mode,class_number:mode==="teacher"?2:12},admin,[]);await s.activate();
  for(let i=0;i<2;i++)await s.evaluate([{role:"user",content:"I have a house."}],corr,new AbortController().signal);
  vi.advanceTimersByTime(150000);return s.evaluate([{role:"user",content:"It has two rooms."}],corr,new AbortController().signal);
}
describe("server-owned class voice grades",()=>{
  it("teacher approves at exactly 70 percent",async()=>{const r=await complete(70);expect(r.report.passed).toBe(true);expect(mocks.writes.at(-1)).toMatchObject({status:"passed",score:70});});
  it("teacher fails at 69 percent",async()=>{const r=await complete(69);expect(r.report.passed).toBe(false);expect(mocks.writes.at(-1)).toMatchObject({status:"failed",score:69});});
  it("B1 voice examination fails at 84 percent",async()=>{expect((await complete(84,"exam_voice")).report.passed).toBe(false);});
  it("B1 voice examination passes at 85 percent",async()=>{expect((await complete(85,"exam_voice")).report.passed).toBe(true);});
  it("model cannot finish before the prescribed time",async()=>{const s=classVoiceSession(attempt,admin,[]);await s.activate();for(let i=0;i<4;i++)expect((await s.evaluate([{role:"user",content:"Hello"}],corr,new AbortController().signal)).report.complete).toBe(false);});
  it("an early Stop never approves a class",async()=>{const s=classVoiceSession(attempt,admin,[]);await s.activate();await s.close();expect(mocks.writes.at(-1)).toMatchObject({status:"interrupted",score:0});});
  it("deadline closes and saves the last verified scores without another paid request",async()=>{const s=classVoiceSession(attempt,admin,[]);await s.activate();for(let i=0;i<3;i++)await s.evaluate([{role:"user",content:"Hello"}],corr,new AbortController().signal);vi.advanceTimersByTime(180000);await s.close();expect(mocks.writes.at(-1)).toMatchObject({status:"passed",score:70});expect(mocks.stream).toHaveBeenCalledTimes(3);});
  it("incomplete inference cannot write a grade",async()=>{const s=classVoiceSession(attempt,admin,[]);await s.activate();mocks.completed=false;await expect(s.evaluate([{role:"user",content:"Hello"}],corr,new AbortController().signal)).rejects.toThrow("incompleta");expect(mocks.writes).toHaveLength(1);});
});