import { useState } from "react";
import { ArrowLeft, BookOpen, Mic, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useVoiceCapture } from "@/hooks/use-voice-capture";
import { READING_ITEMS, type ReadingItem } from "@/lib/game-content";
import { completeReading, meaningPassed, readFreeGameState, readingPassed, readingScore, writeFreeGameState } from "@/lib/free-games";
import { recordRecovery } from "@/lib/practice-recovery";
import { assessReadingInterpretation } from "@/lib/reading-game.functions";

export function ReadingChallenge({ onExit }: { onExit: () => void }) {
  const [state, setState] = useState(() => readFreeGameState());
  const [level, setLevel] = useState(state.readingUnlocked);
  const item = READING_ITEMS.find((entry) => entry.level === level) ?? READING_ITEMS[0]!;
  const [stage, setStage] = useState<"read" | "meaning" | "done">("read");
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [typed, setTyped] = useState("");
  const [meaning, setMeaning] = useState("");
  const [busy, setBusy] = useState(false);
  const voice = useVoiceCapture();

  const choose = (next: number) => {
    if (next > state.readingUnlocked) return;
    setLevel(next); setStage("read"); setScore(null); setFeedback(""); setTyped(""); setMeaning("");
  };
  const remember = (ok=false) => recordRecovery({id:item.id,en:item.text,pt:item.meaning,help:`Lê por partes. Ideia principal: ${item.meaning}`,kind:"reading"},ok);
  const assessReading = (heard: string) => {
    const value = readingScore(heard, item.text);
    setScore(value); setTyped(heard);
    if (readingPassed(value)) { setStage("meaning"); setFeedback("Leitura aceite. Agora mostra que entendeste."); }
    else { remember(); setFeedback("Ainda faltam algumas palavras. Ouve com calma e lê outra vez; só avanças depois de uma leitura correta."); }
  };
  const capture = async () => {
    setFeedback("");
    const heard = await voice.capture("en-US", { maxMs: Math.max(15000, item.minutes * 60000), retry: false });
    if (heard.length) assessReading(heard.reduce((best, current) => readingScore(current, item.text) > readingScore(best, item.text) ? current : best, ""));
  };
  const checkMeaning = async () => {
    if (!meaning.trim()) return;
    setBusy(true); setFeedback("");
    if (item.level >= 9) {
      const result = await assessReadingInterpretation({ data: { text: item.text, answer: meaning } });
      setBusy(false);
      if (result.unavailable) { setFeedback(result.message); return; }
      setScore(result.score); setFeedback(result.feedback);
      if (!result.passed) { remember(); return; }
    } else {
      setBusy(false);
      if (!meaningPassed(meaning, item.accepted)) { remember(); setFeedback("A tradução ainda não mostra a ideia principal. Tenta incluir quem fez o quê e o que aconteceu depois."); return; }
      setFeedback("Muito bem! Leitura e significado concluídos.");
    }
    remember(true);
    const next = completeReading(state, item.id, item.level, score ?? 7);
    setState(next); writeFreeGameState(next); setStage("done");
  };

  return <section className="flex flex-1 flex-col gap-4">
    <button type="button" onClick={onExit} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Voltar aos jogos</button>
    <div><h2 className="font-display text-2xl font-bold">📖 Desafio da leitura</h2><p className="text-sm text-muted-foreground">Grátis, sem plano e sem Lilas. Os primeiros níveis funcionam offline.</p></div>
    <div className="flex flex-wrap gap-2">{READING_ITEMS.map((entry) => <Button key={entry.id} size="sm" variant={entry.level === level ? "default" : "outline"} disabled={entry.level > state.readingUnlocked} onClick={() => choose(entry.level)}>{entry.level > state.readingUnlocked ? "🔒" : ""}{entry.level}</Button>)}</div>
    <div className="rounded-3xl border border-border bg-card p-5">
      <p className="text-xs font-bold uppercase tracking-wider text-primary">Nível {item.level} · {item.minutes < 1 ? "menos de 1 min" : `cerca de ${item.minutes} min`}</p>
      <h3 className="mt-1 font-display text-xl font-bold">{item.title}</h3>
      <p className="mt-4 max-h-72 overflow-y-auto whitespace-pre-line text-lg leading-relaxed">{item.text}</p>
      <p className="mt-3 text-xs text-muted-foreground">{item.text.length} caracteres</p>
    </div>
    {score !== null && <p className="rounded-2xl bg-secondary p-3 text-center font-display text-xl font-bold">Nota de leitura e pronúncia: {score}/10</p>}
    {stage === "read" && <div className="grid gap-3">
      <p className="text-sm font-semibold">1. Lê o texto em voz alta. A correção offline é uma estimativa baseada nas palavras reconhecidas.</p>
      <Button size="lg" onClick={() => voice.on ? voice.stop() : void capture()} className={voice.on ? "bg-destructive text-destructive-foreground" : ""}>{voice.on ? <><Square />Parar e avaliar</> : <><Mic />Começar a ler</>}</Button>
      {voice.on && !voice.interim && <p role="status" className="text-sm font-semibold text-muted-foreground">{voice.ready ? "🟢 Pode ler agora" : "🎙️ A abrir o microfone…"}</p>}
      {voice.interim && <p className="text-sm text-muted-foreground">A ouvir: {voice.interim}</p>}
      {voice.message && <p role="alert" className="text-sm text-destructive">{voice.message}</p>}
      <details className="rounded-2xl border border-border p-3"><summary className="cursor-pointer text-sm font-semibold">Sem reconhecimento de voz? Usa o modo offline</summary><Textarea className="mt-3" value={typed} onChange={(event) => setTyped(event.target.value)} placeholder="Escreve o texto que leste…" rows={4} /><Button className="mt-2" disabled={!typed.trim()} onClick={() => assessReading(typed)}>Avaliar leitura escrita</Button></details>
    </div>}
    {stage === "meaning" && <div className="grid gap-3">
      <p className="text-sm font-semibold">2. {item.level >= 9 ? "Interpreta o texto em português: ideia principal, provas e conclusão. A IA avalia gratuitamente." : "Diz ou escreve em português o que o texto significa."}</p>
      <Textarea value={meaning} onChange={(event) => setMeaning(event.target.value)} rows={5} placeholder={item.level >= 9 ? "O texto mostra que…" : "Em português…"} />
      <Button size="lg" disabled={busy || !meaning.trim()} onClick={() => void checkMeaning()}>{busy ? "A avaliar gratuitamente…" : "Verificar significado"}</Button>
    </div>}
    {stage === "done" && <div className="grid gap-3 rounded-3xl bg-secondary p-5 text-center"><BookOpen className="mx-auto size-10 text-primary" /><h3 className="font-display text-2xl font-bold">Nível concluído!</h3><p>{feedback}</p>{item.level < 10 && <Button onClick={() => choose(item.level + 1)}>Ir para o nível {item.level + 1}</Button>}</div>}
    {feedback && stage !== "done" && <p role="status" className="rounded-2xl bg-secondary p-3 text-sm font-semibold">{feedback}</p>}
  </section>;
}
