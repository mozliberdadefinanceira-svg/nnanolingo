import type { Word } from "./content";
import { ALL_WORDS } from "./content";
import { getPersonalItems } from "./personal";
import { applyAnswer, readProgress, update, today, reviewIds, type Progress } from "./progress";
import { PRACTICE_WORDS, CONJUGATION_WORDS } from "./practice-supplement";
import { passageBankWords } from "./passage/progress";
export type RecoveryItem = { id:string; en:string; pt:string; help:string; kind:"word"|"reading"|"dictation"|"sentence"|"conjugation"; updatedAt:string };
export function recordRecovery(item: Omit<RecoveryItem,"updatedAt">, ok=false, helped=false) {
  update(p => ({ ...p, recoveryItems:{...p.recoveryItems,[item.id]:{...item,updatedAt:new Date().toISOString()}},words:{...p.words,[item.id]:applyAnswer(p.words[item.id],ok,helped,today())} }));
}
export function recoverWord(word: Word, ok=false, helped=false) {
  recordRecovery({id:word.id,en:word.en,pt:word.pt,help:word.note ?? `Ouve ${word.en}, lembra-te de «${word.pt}» e tenta sem ajuda.`,kind:word.id.startsWith("conjugation-")?"conjugation":"word"},ok,helped);
}
export function recoveryWords(p: Progress): Word[] {
  const all=[...ALL_WORDS,...PRACTICE_WORDS,...CONJUGATION_WORDS,...getPersonalItems(),...passageBankWords(p),...Object.values(p.recoveryItems ?? {}).map(r=>({id:r.id,en:r.en,pt:r.pt,note:r.help}))];
  const unresolved=Object.keys(p.recoveryItems ?? {}).filter(id=>(p.words[id]?.wrong ?? 0)>0 && (p.words[id]?.streak ?? 0)<2);
  const ids=[...new Set([...reviewIds(p),...unresolved])].sort((a,b)=>(p.words[b]?.wrong ?? 0)-(p.words[a]?.wrong ?? 0));
  return ids.map(id=>all.find(w=>w.id===id)).filter((w):w is Word=>!!w);
}
export function recoverDefense(ids: string[]) {
  const p=readProgress(); const all=[...ALL_WORDS,...PRACTICE_WORDS,...CONJUGATION_WORDS,...getPersonalItems(),...passageBankWords(p)];
  for (const id of new Set(ids)) { const w=all.find(w=>w.id===id); if(w) recoverWord(w); }
}
