import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookmarkPlus, ExternalLink, LoaderCircle, Volume2 } from "lucide-react";
import { ALL_WORDS, ptOf } from "@/lib/content";
import { createPersonalItem, addPersonalItem, getPersonalItems } from "@/lib/personal";
import { recordAnswer, useProgress } from "@/lib/progress";
import { cleanWord, readingWordId } from "@/lib/skill-progress";
import { explainSkillWord } from "@/lib/skill-practice.functions";
import { speak } from "@/lib/speech";
import type { ReadingActivity } from "@/lib/skills/spec";
import { Button } from "@/components/ui/button";
import { ComprehensionQuestions } from "./ComprehensionQuestions";

type WordResult = { word: string; meaning: string; example: string; saved: boolean };

export function ReadingPractice({ activity }: { classNumber: number; activity: ReadingActivity }) {
  const locale = useProgress().locale;
  const lookupFn = useServerFn(explainSkillWord);
  const [selected, setSelected] = useState<WordResult | null>(null);
  const [error, setError] = useState("");
  const lookup = useMutation({
    mutationFn: lookupFn,
    onError: () => setError("Não foi possível buscar este significado agora. A palavra continua disponível para ouvir e tentar novamente."),
  });

  const save = (word: string, meaning: string, example: string) => {
    const existing = getPersonalItems().find((item) => item.en.toLowerCase() === word.toLowerCase());
    const id = existing?.id ?? readingWordId(word);
    if (!existing) addPersonalItem({ ...createPersonalItem(meaning, word), id });
    recordAnswer(id, true, true);
    setSelected({ word, meaning, example, saved: true });
  };

  const inspect = (raw: string, context: string) => {
    const word = cleanWord(raw);
    if (!word) return;
    speak(word, { lang: "en-US" });
    setError("");
    const known = ALL_WORDS.find((item) => item.en.toLowerCase() === word.toLowerCase());
    if (known) {
      const meaning = ptOf(known, locale);
      save(word, meaning, `Practice this word: ${word}.`);
      return;
    }
    setSelected({ word, meaning: "", example: "", saved: false });
    lookup.mutate({ data: { word, context: context.slice(0, 900) } }, {
      onSuccess: (result) => save(word, result.meaning, result.example),
    });
  };

  return (
    <div>
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h2 className="font-display text-2xl font-bold">{activity.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{activity.instructions}</p>
        <div className="mt-4 space-y-4 rounded-2xl bg-background p-4 font-serif text-[1.06rem] leading-8">
          {activity.text.split("\n\n").map((paragraph, paragraphIndex) => (
            <p key={paragraphIndex}>
              {paragraph.split(/(\s+)/u).map((token, index) => /\s/u.test(token) ? token : (
                <button
                  type="button"
                  key={`${paragraphIndex}-${index}`}
                  onClick={() => inspect(token, paragraph)}
                  className="inline rounded px-0.5 text-left underline decoration-transparent decoration-2 underline-offset-4 hover:bg-primary/10 hover:decoration-primary focus-visible:outline-2 focus-visible:outline-primary"
                  aria-label={`Ouvir e explicar ${cleanWord(token)}`}
                >{token}</button>
              ))}
            </p>
          ))}
        </div>
        {activity.source && <a href={activity.source.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs text-primary underline">{activity.source.label}<ExternalLink className="h-3 w-3" /></a>}
      </section>

      {lookup.isPending && <p role="status" className="mt-3 flex items-center gap-2 rounded-2xl bg-secondary p-3 text-sm"><LoaderCircle className="h-4 w-4 animate-spin" />A buscar o significado de “{selected?.word}”…</p>}
      {error && <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
      {selected?.meaning && (
        <section className="mt-3 rounded-3xl border-2 border-accent/40 bg-accent/10 p-4" aria-live="polite">
          <div className="flex items-start justify-between gap-3">
            <div><h3 className="font-display text-2xl font-bold text-primary">{selected.word}</h3><p className="mt-1 font-semibold">{selected.meaning}</p></div>
            <Button variant="secondary" size="icon" onClick={() => speak(selected.word, { lang: "en-US" })} aria-label={`Ouvir ${selected.word}`}><Volume2 className="h-5 w-5" /></Button>
          </div>
          <p className="mt-3 text-sm italic">{selected.example}</p>
          <p className="mt-3 flex items-center gap-2 text-sm font-bold text-success"><BookmarkPlus className="h-4 w-4" />Guardada no teu banco de palavras e na revisão.</p>
        </section>
      )}
      <ComprehensionQuestions questions={activity.questions} />
    </div>
  );
}
