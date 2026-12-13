import { useEffect, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { newLesson } from "@/lib/lessons";
import { containsPassage, PASSAGE_CATALOG, passageExamples, passageHelp, passageKey, type PassageWord } from "@/lib/passage/catalog";
import { encounterPassage } from "@/lib/passage/progress";
import { today, update, useProgress } from "@/lib/progress";
import { speak } from "@/lib/speech";
import { pronunciationGuide } from "@/lib/pronunciation";
import { Button } from "@/components/ui/button";

/** A separate, ungraded layer on existing examples; never shown during the unaided quiz. */
export function PassageWords({ topicId, examples, onInspect }: { topicId: string; examples: string[]; onInspect: () => void }) {
  const found = newLesson(topicId);
  const progress = useProgress();
  const [selected, setSelected] = useState<PassageWord | null>(null);
  const words = useMemo(() => (found?.spec.passage ?? []).map(([en, pt]) =>
    PASSAGE_CATALOG.find((word) => passageKey(word.en) === passageKey(en)) ?? { en, pt, icon: "🔎" }
  ), [topicId]);
  const contexts = useMemo(() => [...new Set(examples)].filter((text) => words.some((word) => containsPassage(text, word.en))), [examples, words]);
  const day = today();
  useEffect(() => {
    if (!contexts.length) return;
    update((current) => contexts.reduce((next, context) => words.filter((word) => containsPassage(context, word.en))
      .reduce((result, word) => encounterPassage(result, word, `${topicId}:${context}`, day), next), current));
  }, [topicId, contexts, words, day]);
  if (!found || found.classN < 4 || found.classN > 12 || !contexts.length) return null;
  const help = passageHelp(found.classN);
  const encounters = selected ? progress.passageBank?.[passageKey(selected.en)]?.encounters.length ?? 0 : 0;
  const inspect = (word: PassageWord) => { onInspect(); setSelected(word); speak(word.en, { lang: "en-US" }); };
  return <section className="mx-2 mt-3 rounded-2xl border border-primary/30 bg-card p-3" aria-label="Palavras de passagem">
    <h3 className="font-display text-base font-bold">Palavras de passagem</h3>
    <p className="mt-1 text-xs text-muted-foreground">{help === "context" ? "Tenta adivinhar pelo contexto. Depois toca para confirmar." : help === "image" ? "Usa a pista visual. Toca na palavra para descobrir o significado." : "Toca nas palavras sublinhadas para ouvir inglês americano."} Não contam para a provinha.</p>
    <div className="mt-3 space-y-2">
      {contexts.map((context) => <p key={context} className="text-sm leading-8">
        {context.split(/(\b[a-zA-Z]+(?:['’-][a-zA-Z]+)*\b)/g).map((token, index) => {
          const word = words.find((item) => passageKey(item.en) === passageKey(token));
          return word ? <Button key={index} type="button" variant="link" className="h-auto px-1 py-0 font-bold text-primary underline decoration-dotted underline-offset-4" aria-label={`Ouvir e explicar ${word.en}`} onClick={() => inspect(word)}>{token}</Button> : token;
        })}
      </p>)}
    </div>
    {help !== "context" && <div className="mt-2 flex flex-wrap gap-2">{words.filter((word) => contexts.some((text) => containsPassage(text, word.en))).map((word) => <Button type="button" variant="secondary" key={word.en} onClick={() => inspect(word)} aria-label={`Pista para ${word.en}`} className="h-auto whitespace-normal px-3 py-2 text-sm"><span aria-hidden="true">{word.icon} </span>{word.en}{help === "translation" ? ` — ${word.pt}` : ""}</Button>)}</div>}
    {selected && <div className="mt-3 rounded-xl bg-secondary p-3" aria-live="polite">
      <div className="flex items-center justify-between gap-2"><p className="font-bold">{selected.icon} {selected.en} — {selected.pt}</p><Button variant="ghost" size="icon" aria-label={`Ouvir ${selected.en}`} onClick={() => inspect(selected)}><Volume2 className="h-4 w-4" /></Button></div>
      <p className="text-xs text-primary">🇺🇸 {pronunciationGuide(selected.en)}</p>
      <p className="mt-2 text-xs">Guardada no Meu banco de palavras · {encounters} {encounters === 1 ? "encontro" : "encontros"}. Cerca de 10 encontros ajudam a lembrar.</p>
      <p className="mt-1 text-xs text-muted-foreground">A explicação fica em pausa. Usa “Continuar explicação” para voltar a ouvir este trecho.</p>
    </div>}
  </section>;
}

export function lessonPassageExamples(topicId: string) {
  const found = newLesson(topicId);
  return found && found.classN >= 4 && found.classN <= 12 ? passageExamples(found.spec) : [];
}
