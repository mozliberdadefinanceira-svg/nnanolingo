import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Mic, Volume2 } from "lucide-react";
import { MicButton } from "@/components/Session";
import { SentenceOrder } from "@/components/SentenceOrder";
import { Button } from "@/components/ui/button";
import { CLASS_ONE_GENERIC } from "@/lib/class-one-lessons";
import {
  FOUNDATION_SENTENCE_INTRO,
  FOUNDATION_SENTENCE_SPEAK,
  foundationSentenceCombos,
} from "@/lib/foundation-lessons";
import { useGreetingsAutoMic } from "@/lib/greetings-auto-mic";
import { classOnePracticeMatches } from "@/components/ClassOneQuiz";
import type { Locale } from "@/lib/content";
import { matchKind, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";

/** Guided sentence formation for Classes 2–7: understand, order, listen, then speak. */
export function FoundationSentenceBuilder({
  topicId,
  locale,
  onFinish,
}: {
  topicId: string;
  locale: Locale;
  onFinish: () => void;
}) {
  const combos = foundationSentenceCombos(topicId);
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<"intro" | "build" | "listen" | "speak" | "feedback">("intro");
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [audioProblem, setAudioProblem] = useState(false);
  const [replay, setReplay] = useState(0);
  const [automatic] = useGreetingsAutoMic();
  const finished = useRef(false);
  const combo = combos[index];
  const lang = speechLang("pt", locale);

  useEffect(() => {
    if (!combo && !finished.current) {
      finished.current = true;
      onFinish();
    }
  }, [combo, onFinish]);

  useEffect(() => {
    if (!combo) return;
    let parts: SpokenPart[] = [];
    let next = () => {};
    if (stage === "intro") {
      parts = [{ text: FOUNDATION_SENTENCE_INTRO, lang }];
      next = () => setStage("build");
    } else if (stage === "listen") {
      parts = [{ text: FOUNDATION_SENTENCE_SPEAK, lang }, { text: combo.en, lang: "en-US", natural: true }];
      next = () => setStage("speak");
    } else if (stage === "feedback") {
      parts = [{ text: feedback ? CLASS_ONE_GENERIC.correct : CLASS_ONE_GENERIC.wrongPractice, lang }];
      next = () => {
        setHeard(null);
        setFeedback(null);
        if (feedback) advance();
        else setStage("listen");
      };
    } else return;
    setAudioProblem(false);
    const stop = speakSequence(parts, {
      onEnd: next,
      onError: () => setAudioProblem(true),
    });
    return () => stop();
  }, [stage, combo?.id, feedback, replay, lang]);

  const advance = () => {
    if (index + 1 < combos.length) {
      setIndex((value) => value + 1);
      setStage("build");
      return;
    }
    if (finished.current) return;
    finished.current = true;
    onFinish();
  };
  const answer = (alternatives: string[]) => {
    if (!combo || !alternatives.length || stage !== "speak") return;
    const ok = classOnePracticeMatches(alternatives, combo.en, combo.acceptedEn.slice(1)) || matchKind(alternatives, combo.acceptedEn) !== "wrong";
    setHeard(alternatives[0] ?? null);
    setFeedback(ok);
    setStage("feedback");
  };

  if (!combo) return null;
  return (
    <section className="greetings-exercise flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-2" data-foundation-sentences={combo.id}>
      <div className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Completar e formar frases</p>
        <h2 className="mt-1 font-display text-xl font-bold">Frase {index + 1} de {combos.length}</h2>
      </div>
      <div className="rounded-2xl bg-secondary p-4 text-center">
        <p className="text-xs font-extrabold uppercase text-secondary-foreground/70">Significado</p>
        <p className="mt-1 font-display text-xl font-bold text-secondary-foreground">{combo.pt}</p>
      </div>
      {stage === "intro" || stage === "build" ? (
        <SentenceOrder key={combo.id} sentence={combo.en} onSolved={() => setStage("listen")} />
      ) : (
        <div className="rounded-3xl border-2 border-primary/30 bg-card p-4 text-center">
          <p className="text-xs font-bold uppercase text-primary">Frase completa</p>
          <p className="mt-2 break-words font-display text-2xl font-extrabold text-primary">{combo.en}</p>
          <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => { setStage("listen"); setReplay((value) => value + 1); }}>
            <Volume2 /> Ouvir a frase
          </Button>
        </div>
      )}
      {heard && <p className="text-center text-xs text-muted-foreground">Ouvi: “{heard}”</p>}
      {feedback !== null && <p role="status" className="text-center font-bold text-success">{feedback ? <><Check className="inline" /> Muito bem!</> : "Vamos ouvir e tentar outra vez."}</p>}
      {audioProblem && <Button type="button" variant="secondary" onClick={() => setReplay((value) => value + 1)}><Volume2 /> Tentar ouvir de novo</Button>}
      {stage === "speak" && (
        <div className="mt-auto flex flex-col items-center gap-2">
          <p className="text-center text-sm font-semibold"><Mic className="mr-1 inline h-4 w-4" /> Diz a frase completa em inglês</p>
          <MicButton key={`${combo.id}-${replay}`} lang="en-US" autoStart={automatic ? 1 : 0} onResult={answer} compact />
          <button type="button" className="text-xs text-muted-foreground underline-offset-2 hover:underline" onClick={advance}>Agora não posso falar · continuar <ArrowRight className="inline h-3 w-3" /></button>
        </div>
      )}
    </section>
  );
}
