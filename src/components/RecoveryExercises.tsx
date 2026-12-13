import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Session, drillSteps, MicButton } from "@/components/Session";
import { ConjugationGame } from "@/components/games/ConjugationGame";
import { PRACTICE_WORDS } from "@/lib/practice-supplement";
import { getDefenseRecovery } from "@/lib/practice-recovery.functions";
import { recordRecovery, recoveryWords, type RecoveryItem } from "@/lib/practice-recovery";
import { recordAnswer, update, useProgress } from "@/lib/progress";
import { normalize, speak } from "@/lib/speech";
import { readingPassed, readingScore, meaningPassed } from "@/lib/free-games";
import { READING_ITEMS } from "@/lib/game-content";
import { assessReadingInterpretation } from "@/lib/reading-game.functions";
import { localAccountId } from "@/lib/local-account";
export function RecoveryExercises(){
 const p=useProgress(), fetch=useServerFn(getDefenseRecovery);
 const {data}=useQuery({queryKey:["defense-recovery",localAccountId()],queryFn:()=>fetch(),enabled:typeof navigator!=="undefined"&&navigator.onLine});
 useEffect(()=>{if(!data)return; const fresh=data.filter(item=>!(p.recoverySources ?? []).includes(`${item.source}:${item.id}`)); if(!fresh.length)return;
  for(const item of fresh)recordRecovery(item); update(q=>({...q,recoverySources:[...new Set([...(q.recoverySources ?? []),...fresh.map(item=>`${item.source}:${item.id}`)])]}));
 },[data]);
 const [selected,setSelected]=useState<RecoveryItem|null>(null),[conjugation,setConjugation]=useState(false),[connectors,setConnectors]=useState(false);
 const queue=recoveryWords(p);
 if(conjugation)return <ConjugationGame onExit={()=>setConjugation(false)} />;
 if(selected){
  if(selected.kind==="reading"||selected.kind==="dictation"||selected.kind==="sentence")return <PassageRecovery item={selected} onExit={()=>setSelected(null)} />;
  return <section><Button variant="ghost" onClick={()=>setSelected(null)}>Voltar aos exercícios</Button><p className="my-3 rounded-2xl bg-secondary p-4 text-sm">{selected.help}</p><Session initial={drillSteps([{id:selected.id,en:selected.en,pt:selected.pt,note:selected.help}])} allowHelp supportive onFinish={()=>setSelected(null)} /></section>;
 }
 if(connectors)return <section><Button variant="ghost" onClick={()=>setConnectors(false)}>Voltar aos exercícios</Button><Session allowHelp supportive initial={drillSteps(PRACTICE_WORDS.filter(w=>["so","therefore","as a result","although","however","nevertheless","despite","even though"].includes(w.en)))} onFinish={()=>setConnectors(false)} /></section>;
 return <section className="mb-5 space-y-3"><Button className="h-auto w-full whitespace-normal py-4" onClick={()=>setConjugation(true)}>🔤 Conjugação dos verbos · praticar com ajuda</Button><Button variant="outline" className="h-auto w-full whitespace-normal py-3" onClick={()=>setConnectors(true)}>Conectores consecutivos e concessivos</Button>{queue.length>0&&<div className="rounded-2xl border-2 border-primary/25 bg-card p-4"><h2 className="font-display text-xl font-bold">Aprender com os meus erros</h2><p className="mt-1 text-sm text-muted-foreground">Jogos e leitura: as dificuldades mais repetidas vêm primeiro. Abre uma para receber ajuda.</p><div className="mt-3 grid gap-2">{queue.slice(0,12).map(w=><Button key={w.id} variant="outline" className="h-auto justify-start whitespace-normal py-3 text-left" onClick={()=>setSelected(p.recoveryItems?.[w.id] ?? {id:w.id,en:w.en,pt:w.pt,help:w.note ?? `Lembra-te: ${w.en} significa ${w.pt}.`,kind:"word",updatedAt:""})}>{w.en.length>95?w.en.slice(0,95)+"…":w.en}</Button>)}</div></div>}</section>;
}
function PassageRecovery({item,onExit}:{item:RecoveryItem;onExit:()=>void}){
 const [answer,setAnswer]=useState(""),[meaning,setMeaning]=useState(""),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[help,setHelp]=useState(false),[read,setRead]=useState(false);
 const assess=useServerFn(assessReadingInterpretation);
 function checkRead(text:string){setAnswer(text);const ok=item.kind==="reading"?readingPassed(readingScore(text,item.en)):normalize(text)===normalize(item.en);recordAnswer(item.id,ok,help);setRead(ok);setMessage(ok?"Muito bem. Agora explica o significado.":"Ainda falta. Usa a ajuda e tenta outra vez.");}
 async function checkMeaning(){setBusy(true);try{const entry=READING_ITEMS.find(r=>r.id===item.id);let ok=false;if(entry&&entry.level<9)ok=meaningPassed(meaning,entry.accepted);else{const r=await assess({data:{text:item.en,answer:meaning}});if(r.unavailable){setMessage(r.message);return;}ok=r.passed;setMessage(r.feedback);}recordAnswer(item.id,ok,help);if(ok)setMessage("Conseguiste! Esta leitura vai voltar numa revisão para consolidar.");else setMessage("Revê a ideia principal e tenta incluir uma prova do texto.");}finally{setBusy(false);}}
 return <section className="space-y-4"><Button variant="ghost" onClick={onExit}>Voltar aos exercícios</Button><h2 className="font-display text-2xl font-bold">Rever {item.kind==="reading"?"leitura":"escrita"}</h2>{item.kind!=="dictation"&&<p className="max-h-80 overflow-y-auto rounded-2xl border border-border p-4 leading-relaxed">{item.en}</p>}<Button variant="outline" onClick={()=>speak(item.en)}>Ouvir por partes</Button><Button variant="outline" onClick={()=>setHelp(true)}>Preciso de ajuda</Button>{help&&<p className="rounded-2xl bg-secondary p-4 text-sm">{item.help}</p>}{!read?<><Textarea aria-label="Resposta de recuperação" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Lê em voz alta ou escreve o que ouviste" /><MicButton lang="en-US" onResult={a=>{if(a[0])checkRead(a[0]);}}/><Button disabled={!answer.trim()} onClick={()=>checkRead(answer)}>Verificar recuperação</Button></>:item.kind==="reading"?<><Textarea aria-label="Significado da leitura" value={meaning} onChange={e=>setMeaning(e.target.value)} placeholder="Explica em português o que o texto quer dizer"/><Button disabled={busy||!meaning.trim()} onClick={()=>void checkMeaning()}>{busy?"A avaliar…":"Verificar significado"}</Button></>:<Button onClick={onExit}>Continuar os exercícios</Button>}{message&&<p role="status" className="rounded-2xl bg-secondary p-4">{message}</p>}</section>;
}
