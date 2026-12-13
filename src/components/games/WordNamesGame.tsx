import { useEffect, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { MicButton } from "@/components/Session";
import { Button } from "@/components/ui/button";
import { helpOptions, ptAnswers, ptOf, shuffle, type Word } from "@/lib/content";
import { isMatch, speechLang, tone } from "@/lib/speech";
import { learnedWords, recordAnswer, useProgress } from "@/lib/progress";
import { readFreeGameState, writeFreeGameState } from "@/lib/free-games";
import { PRACTICE_WORDS } from "@/lib/practice-supplement";
import { recoverWord } from "@/lib/practice-recovery";
import { getPersonalItems } from "@/lib/personal";

export function WordNamesGame({ onExit }: { onExit: () => void }) {
  const progress = useProgress();
  const pool = useMemo(() => {
    const known = learnedWords(progress);
    return [...PRACTICE_WORDS, ...known, ...getPersonalItems()].filter((w,i,all)=>all.findIndex(x=>x.en.toLowerCase()===w.en.toLowerCase())===i);
  }, [progress]);
  const [saved, setSaved] = useState(() => readFreeGameState());
  const [queue, setQueue] = useState<string[]>(() => shuffle(pool).sort((a,b)=>(progress.words[b.id]?.wrong ?? 0)-(progress.words[a.id]?.wrong ?? 0) || Number(b.id.startsWith("practice-"))-Number(a.id.startsWith("practice-"))).map((word) => word.id));
  const current: Word | undefined = pool.find((word) => word.id === queue[0]) ?? pool[0];
  const [stage, setStage] = useState<"speak" | "options" | "feedback">("speak");
  const [time, setTime] = useState(10);
  const [correct, setCorrect] = useState(false);
  const [points, setPoints] = useState(0);
  const [options, setOptions] = useState<string[]>([]);

  useEffect(() => {
    if (!current || stage === "feedback") return;
    setTime(10);
    if (stage === "options") setOptions(helpOptions(current, progress.locale, pool));
    const timer = setInterval(() => setTime((value) => value - 1), 1000);
    return () => clearInterval(timer);
  }, [current?.id, stage]);
  useEffect(() => {
    if (time > 0 || stage === "feedback") return;
    if (stage === "speak") setStage("options"); else finish(false);
  }, [time]);

  function finish(ok: boolean) {
    if (!current || stage === "feedback") return;
    setCorrect(ok); setStage("feedback"); tone(ok);
    if (ok) setPoints((value) => value + 1);
    recoverWord(current, ok, stage === "options");
    const difficulty = Math.max(0, (saved.wordDifficulty[current.id] ?? 0) + (ok ? -1 : 1));
    const state = { ...saved, wordDifficulty: { ...saved.wordDifficulty, [current.id]: difficulty } };
    setSaved(state); writeFreeGameState(state);
  }
  function next() {
    if (!current) return;
    let rest = queue.slice(1);
    if (!correct || (progress.words[current.id]?.streak ?? 0) < 2) rest.splice(Math.min(2, rest.length), 0, current.id);
    if (!rest.length) rest = shuffle(pool).sort((a, b) => (saved.wordDifficulty[b.id] ?? 0) - (saved.wordDifficulty[a.id] ?? 0)).map((word) => word.id);
    setQueue(rest); setStage("speak");
  }
  if (!current) return <div className="grid gap-4"><Button variant="ghost" onClick={onExit}><ArrowLeft />Voltar</Button><p>Completa uma aula para abrir estas palavras.</p></div>;

  return <section className="flex flex-1 flex-col gap-5">
    <button type="button" onClick={onExit} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Voltar aos jogos</button>
    <div><h2 className="font-display text-2xl font-bold">⚡ Palavras e nomes</h2><p className="text-sm text-muted-foreground">Grátis e offline. As tuas dificuldades voltam até conseguires.</p></div>
    <div className="flex items-center justify-between font-bold"><span>{points} acertos</span><span className={time <= 3 && stage !== "feedback" ? "text-destructive" : ""}>⏱ {Math.max(0, time)}s</span></div>
    <div className="rounded-3xl border-2 border-border bg-card p-8 text-center"><p className="font-display text-4xl font-bold">{current.en}</p><p className="mt-2 text-sm text-muted-foreground">Diz a tradução em português</p></div>
    {stage === "speak" && <div className="grid gap-3"><MicButton key={`${current.id}-speak`} lang={speechLang("pt", progress.locale)} onResult={(alternatives) => { if (!alternatives.length) return; if (isMatch(alternatives, ptAnswers(current))) finish(true); else { recoverWord(current); setStage("options"); } }} /><Button variant="outline" onClick={() => { recoverWord(current); setStage("options"); }}>Não sei</Button></div>}
    {stage === "options" && <div className="grid gap-3"><p className="text-center text-sm font-semibold">Escolhe a tradução certa em 10 segundos.</p><div className="grid grid-cols-2 gap-2">{options.map((option) => <Button key={option} variant="outline" className="h-auto min-h-16 whitespace-normal" onClick={() => finish(option === ptOf(current, progress.locale))}>{option}</Button>)}</div></div>}
    {stage === "feedback" && <div className="grid gap-3 rounded-2xl bg-secondary p-4 text-center"><p className="font-display text-2xl font-bold">{correct ? "✅ Conseguiste!" : "💡 Vamos repetir esta palavra."}</p><p>A tradução é <b>{ptOf(current, progress.locale)}</b>.</p><Button onClick={next}>{correct ? "Próxima palavra" : "Continuar; ela vai aparecer de novo"}</Button></div>}
  </section>;
}
