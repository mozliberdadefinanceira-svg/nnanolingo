import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Volume2 } from "lucide-react";
import { ClassOneQuiz, type ClassOneQuizResult } from "@/components/ClassOneQuiz";
import { Mentor } from "@/components/Mentor";
import { Button } from "@/components/ui/button";
import { CLASS_ONE_GENERIC, classOneWordTopic, type QuizQuestion } from "@/lib/class-one-lessons";
import { CLASS_ONE_AUDIO_REVIEW_START, hasCompleteClassOneSulafat } from "@/lib/class-one-experience";
import type { Locale } from "@/lib/content";
import { speakSequence, speechLang } from "@/lib/speech";
import { unlockHandsFree } from "@/lib/handsfree";
import { setVoiceScope } from "@/lib/voice-audio";

export function ClassOneReview({
  questions,
  locale,
}: {
  questions: QuizQuestion[];
  locale: Locale;
}) {
  const [stage, setStage] = useState<"intro" | "quiz" | "done">("intro");
  const [result, setResult] = useState<ClassOneQuizResult | null>(null);
  const sulafat = questions.length > 0 && questions.every((question) =>
    hasCompleteClassOneSulafat(classOneWordTopic(question.sourceId)?.id ?? ""),
  );
  setVoiceScope(sulafat ? "greetings" : null);
  useEffect(() => () => setVoiceScope(null), []);

  const start = () => {
    unlockHandsFree(false);
    speakSequence([{ text: sulafat ? CLASS_ONE_AUDIO_REVIEW_START : CLASS_ONE_GENERIC.reviewStart, lang: speechLang("pt", locale) }], {
      onEnd: () => setStage("quiz"),
      onError: () => setStage("quiz"),
    });
  };

  if (stage === "done")
    return (
      <div className="greetings-lesson flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <Mentor crop="full" celebrating />
        <CheckCircle2 className="h-9 w-9 text-success" />
        <h2 className="font-display text-3xl font-extrabold">Revisão feita!</h2>
        <p className="text-muted-foreground">
          Acertaste {result?.correct ?? 0} de {result?.total ?? questions.length}. As próximas
          revisões voltam no dia certo.
        </p>
        <Link
          to="/"
          className="w-full max-w-sm rounded-2xl bg-primary py-4 font-bold text-primary-foreground"
        >
          Voltar ao início
        </Link>
      </div>
    );

  if (stage === "quiz")
    return (
      <div className="greetings-lesson flex min-h-0 flex-1 flex-col">
        <ClassOneQuiz
          questions={questions}
          onFinish={(value) => {
            setResult(value);
            setStage("done");
          }}
        />
      </div>
    );

  return (
    <div className="greetings-lesson flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <Mentor crop="full" emotion="ready" />
      <h2 className="font-display text-3xl font-extrabold">Revisão rápida</h2>
      <p className="max-w-sm text-muted-foreground">
        São {questions.length} perguntas sem ajuda para veres o que ainda lembras. Nas imagens,
        responde em inglês; quando ouvires inglês, diz o significado.
      </p>
      <Button
        size="lg"
        onClick={start}
        className="h-auto w-full max-w-sm rounded-2xl py-4 font-display text-lg font-bold"
      >
        <Volume2 className="h-5 w-5" />
        Começar revisão
      </Button>
    </div>
  );
}
