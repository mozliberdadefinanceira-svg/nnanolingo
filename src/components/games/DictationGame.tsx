import { useEffect, useState } from "react";
import { ArrowLeft, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DICTATION_EN, DICTATION_PT } from "@/lib/game-content";
import { readFreeGameState, writeFreeGameState } from "@/lib/free-games";
import { normalize, tone } from "@/lib/speech";
import { recordRecovery } from "@/lib/practice-recovery";
import { speakDictation } from "@/lib/game-voice";

export function DictationGame({ onExit }: { onExit: () => void }) {
  const [saved, setSaved] = useState(() => readFreeGameState());
  const [language, setLanguage] = useState<"en" | "pt">("en");
  const list = language === "en" ? DICTATION_EN : DICTATION_PT;
  const index = saved.dictationIndex % list.length;
  const current = list[index]!;
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [points, setPoints] = useState(0);

  useEffect(() => { setAnswer(""); setChecked(false); const timer = setTimeout(() => speakDictation(current, language), 300); return () => clearTimeout(timer); }, [index, language]);
  const check = () => {
    const ok = normalize(answer) === normalize(current);
    recordRecovery({id:`dictation-${language}-${index}`,en:current,pt:language === "pt" ? current : "Ouve e escreve exatamente a frase em inglês.",help:`Ouve por partes e compara com: ${current}`,kind:"dictation"},ok);
    setCorrect(ok); setChecked(true); tone(ok); if (ok) setPoints((value) => value + 1);
  };
  const next = () => {
    const state = { ...saved, dictationIndex: saved.dictationIndex + 1 };
    setSaved(state); writeFreeGameState(state);
  };

  return <section className="flex flex-1 flex-col gap-5">
    <button type="button" onClick={onExit} className="flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Voltar aos jogos</button>
    <div><h2 className="font-display text-2xl font-bold">✍️ Ditado</h2><p className="text-sm text-muted-foreground">Sem IA, sem Lilas e disponível offline com as vozes instaladas.</p></div>
    <div className="grid grid-cols-2 gap-2"><Button variant={language === "en" ? "default" : "outline"} onClick={() => setLanguage("en")}>Inglês · Jennifer</Button><Button variant={language === "pt" ? "default" : "outline"} onClick={() => setLanguage("pt")}>Português · Francisca</Button></div>
    <p className="text-center text-sm font-bold text-muted-foreground">Frase {index + 1}/{list.length} · {points} certas nesta partida</p>
    <button type="button" onClick={() => speakDictation(current, language)} className="grid min-h-36 w-full place-items-center rounded-3xl border-2 border-border bg-card p-6"><Volume2 className="size-12 text-primary" /><span className="font-semibold">Ouvir o ditado</span></button>
    <Textarea autoCapitalize="sentences" value={answer} onChange={(event) => { setAnswer(event.target.value); setChecked(false); }} disabled={checked} rows={4} placeholder="Escreve exatamente o que ouviste…" />
    {!checked ? <Button size="lg" disabled={!answer.trim()} onClick={check}>Verificar escrita</Button> : <div className="grid gap-3 rounded-2xl bg-secondary p-4"><p className="font-display text-xl font-bold">{correct ? "✅ Escreveste corretamente!" : "💡 Ainda não foi desta."}</p><p className="text-sm">Resposta: <b>{current}</b></p><Button onClick={next}>Próximo ditado</Button></div>}
  </section>;
}
