import { useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CONJUGATIONS } from "@/lib/practice-supplement";
import { useProgress } from "@/lib/progress";
import { normalize, speak, tone } from "@/lib/speech";
import { recordRecovery } from "@/lib/practice-recovery";
export function ConjugationGame({ onExit }: { onExit:()=>void }) {
  const p=useProgress(); const [queue,setQueue]=useState(()=>[...CONJUGATIONS].sort((a,b)=>(p.words[b.id]?.wrong ?? 0)-(p.words[a.id]?.wrong ?? 0)).map(c=>c.id));
  const item=CONJUGATIONS.find(c=>c.id===queue[0]) ?? CONJUGATIONS[0]!;
  const [answer,setAnswer]=useState(""),[checked,setChecked]=useState(false),[correct,setCorrect]=useState(false),[help,setHelp]=useState(false),[points,setPoints]=useState(0);
  function check(){ const ok=normalize(answer)===normalize(item.answer);setCorrect(ok);setChecked(true);tone(ok);if(ok)setPoints(n=>n+1);recordRecovery({id:item.id,en:item.prompt.replace("___",item.answer),pt:item.meaning,help:item.help,kind:"conjugation"},ok,help); }
  function next(){let rest=queue.slice(1);if(!correct)rest.splice(Math.min(2,rest.length),0,item.id);if(!rest.length)rest=CONJUGATIONS.map(c=>c.id);setQueue(rest);setAnswer("");setChecked(false);setHelp(false);}
  return <section className="space-y-5"><Button variant="ghost" onClick={onExit}><ArrowLeft />Voltar</Button><h2 className="font-display text-2xl font-bold">Conjugação dos verbos</h2><p className="text-sm text-muted-foreground">100% grátis e offline · {points} acertos. As formas difíceis voltam mais cedo.</p><div className="rounded-3xl border-2 border-border bg-card p-6"><p className="text-sm font-bold text-primary">{item.tense} · {item.verb}</p><p className="mt-3 font-display text-2xl font-bold">{item.prompt}</p><p className="mt-2 text-sm text-muted-foreground">{item.meaning}</p></div><Input aria-label="Forma do verbo" value={answer} disabled={checked} onChange={e=>setAnswer(e.target.value)} placeholder="Completa com a forma correta" />{!checked?<div className="grid gap-3"><Button disabled={!answer.trim()} onClick={check}>Verificar conjugação</Button><Button variant="outline" onClick={()=>setHelp(true)}>Preciso de ajuda</Button></div>:<div className="rounded-2xl bg-secondary p-4"><p className="font-bold">{correct?"Correto!":"Vamos aprender esta forma."}</p><p>{item.prompt.replace("___",item.answer)}</p><Button variant="ghost" onClick={()=>speak(item.prompt.replace("___",item.answer))}><Volume2 />Ouvir exemplo</Button><Button className="mt-3 w-full" onClick={next}>Próximo verbo</Button></div>}{(help||checked)&&<p role="status" className="rounded-2xl bg-secondary p-4 text-sm">{item.help}</p>}</section>;
}
