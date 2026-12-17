import { voiceScope } from "@/lib/voice-audio";
import { useGreetingsAutoMic } from "@/lib/greetings-auto-mic";
import { useEffect, useRef, useState } from "react";
import { Check, Mic, Volume2, X } from "lucide-react";
import { MicButton } from "@/components/Session";
import { ClassOneScene } from "@/components/ClassOneScene";
import { ClassOneStudio } from "@/components/ClassOneStudio";
import { estimateStudioDuration } from "@/lib/class-one-studio";
import { Button } from "@/components/ui/button";
import {
  classOneAnswerMatches,
  classOneNeedsRefresher,
  classOneRequeue,
  classOneTeacherBlock,
  classOneWordTopic,
  CLASS_ONE_GENERIC,
  type QuizQuestion,
} from "@/lib/class-one-lessons";
import { combinationReviewWord } from "@/lib/lesson-review";
import { recordAnswer, useProgress } from "@/lib/progress";
import { matchKind, normalize, pauseSpeech, resumeSpeech, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";
import { unlockHandsFree } from "@/lib/handsfree";

export type ClassOneQuizResult = {
  correct: number;
  total: number;
  wrongIds: string[];
  wrongSources: string[];
  /** Earlier-theme misses that were finally answered correctly in this quiz. */
  carryResolved: string[];
};

const acceptedPractice = (answer: string, alternatives: string[]) => [answer, ...alternatives];

export function ClassOneQuiz({
  questions,
  onFinish,
}: {
  questions: QuizQuestion[];
  onFinish: (result: ClassOneQuizResult) => void;
}) {
  const p = useProgress();
  const [queue, setQueue] = useState(questions);
  const [index, setIndex] = useState(0);
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [refreshed, setRefreshed] = useState<string[]>([]);
  const [refresher, setRefresher] = useState<string | null>(null);
  const [resolved, setResolved] = useState<string[]>([]);
  const [correct, setCorrect] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [heard, setHeard] = useState<string | null>(null);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const recordedOnly = voiceScope() !== null;
  const [localAutomatic, setLocalAutomatic] = useState(false);
  const [sharedAutomatic, setSharedAutomatic] = useGreetingsAutoMic();
  const automatic = recordedOnly ? sharedAutomatic : localAutomatic;
  const setAutomatic = recordedOnly ? setSharedAutomatic : setLocalAutomatic;
  const [autoRequest, setAutoRequest] = useState(0);
  const automaticRef = useRef(automatic);
  automaticRef.current = automatic;
  const [replayPrompt, setReplayPrompt] = useState(0);
  const [readyTurn, setReadyTurn] = useState<string | null>(null);
  const [audioProblem, setAudioProblem] = useState(false);
  const question = queue[index];
  const turn = `${index}-${question?.id}-${replayPrompt}`;
  const finished = useRef(false);
  const stopAudio = useRef<(() => void) | undefined>(undefined);
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const promptParts = (item: QuizQuestion): SpokenPart[] => {
    const lang = speechLang("pt", p.locale);
    if (item.kind === "translate")
      return item.promptLang === "en"
        ? [{ text: item.prompt ?? item.english ?? "", lang: "en-US", natural: true, brisk: true }]
        : [{ text: item.prompt ?? "", lang }];
    if (item.kind === "meaning")
      return [
        { text: CLASS_ONE_GENERIC.meaningPrompt, lang },
        { text: item.english ?? "", lang: "en-US" },
      ];
    return [{ text: CLASS_ONE_GENERIC.scenePrompt, lang }];
  };

  useEffect(() => {
    if (!question || wasCorrect !== null || refresher) return;
    setReadyTurn(null);
    setAutoRequest(0);
    setAudioProblem(false);
    const stop = speakSequence(promptParts(question), {
      onEnd: () => {
        setReadyTurn(turn);
        if (automaticRef.current) setAutoRequest((value) => value + 1);
      },
      onError: () => setAudioProblem(true),
    });
    stopAudio.current = stop;
    return () => stop();
  }, [question?.id, index, wasCorrect, refresher, replayPrompt]);

  useEffect(
    () => () => {
      stopAudio.current?.();
      clearTimeout(feedbackTimer.current);
    },
    [],
  );

  if (refresher) {
    return <ClassOneRefresher wordId={refresher} locale={p.locale} onDone={() => setRefresher(null)} />;
  }
  if (!question) return null;
  const scoredTotal = questions.filter((item) => !item.carry).length;

  const advance = (
    nextCorrect: number,
    nextWrong: string[],
    nextQueue: QuizQuestion[],
    nextResolved: string[],
    refresh: string | null,
  ) => {
    setAutoRequest(0);
    setReadyTurn(null);
    setHeard(null);
    setWasCorrect(null);
    setQueue(nextQueue);
    if (refresh) setRefresher(refresh);
    if (index + 1 < nextQueue.length) {
      setIndex((value) => value + 1);
      return;
    }
    if (finished.current) return;
    finished.current = true;
    onFinish({
      correct: nextCorrect,
      total: scoredTotal,
      wrongIds: nextWrong,
      wrongSources: [
        ...new Set(
          nextWrong
            .map((id) => questions.find((item) => item.id === id)?.sourceId)
            .filter((id): id is string => !!id),
        ),
      ],
      carryResolved: nextResolved,
    });
  };

  const settle = (ok: boolean) => {
    const scored = !question.carry && !question.filler;
    const nextCorrect = correct + (ok && scored ? 1 : 0);
    const nextWrong = ok || !scored || wrongIds.includes(question.id) ? wrongIds : [...wrongIds, question.id];
    const source = question.sourceId;
    const count = ok ? misses[source] ?? 0 : (misses[source] ?? 0) + 1;
    const nextMisses = { ...misses, [source]: count };
    let nextQueue = queue;
    let nextResolved = resolved;
    if (question.carry && ok) nextResolved = [...new Set([...resolved, source])];
    if (question.carry && !ok && count < 2) nextQueue = classOneRequeue(queue, index, question, count);
    const refresh = !ok && !refreshed.includes(source) && classOneNeedsRefresher(count, !!question.carry) ? source : null;
    if (refresh) setRefreshed((value) => [...value, refresh]);
    setMisses(nextMisses);
    setResolved(nextResolved);
    setCorrect(nextCorrect);
    setWrongIds(nextWrong);
    const lang = speechLang("pt", p.locale);
    // Let the previous prompt's cleanup finish before starting feedback on the shared speech channel.
    feedbackTimer.current = setTimeout(() => {
      const stop = speakSequence(
        [{ text: ok ? CLASS_ONE_GENERIC.correct : CLASS_ONE_GENERIC.wrongQuiz, lang }],
        {
          onEnd: () => advance(nextCorrect, nextWrong, nextQueue, nextResolved, refresh),
          onError: () => advance(nextCorrect, nextWrong, nextQueue, nextResolved, refresh),
        },
      );
      stopAudio.current = stop;
    }, 0);
  };

  const answer = (alternatives: string[]) => {
    if (!alternatives.length || wasCorrect !== null) return;
    const ok = classOneAnswerMatches(question, alternatives);
    setHeard(alternatives[0] ?? null);
    setWasCorrect(ok);
    recordAnswer(question.sourceId, ok, false);
    const combination = combinationReviewWord(question.id, question.english);
    if (combination && combination.id !== question.sourceId) recordAnswer(combination.id, ok, false);
    settle(ok);
  };

  const wantsPortuguese = question.kind === "meaning" || (question.kind === "translate" && question.promptLang === "en");
  const targetLanguage = wantsPortuguese ? speechLang("pt", p.locale) : "en-US";

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-3"
      data-class-one-quiz={question.id}
      data-question-kind={question.kind}
    >
      <div className="flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${(index / queue.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-bold text-muted-foreground">
          {index + 1} de {queue.length}
        </span>
      </div>
      <div className="text-center">
        {question.carry ? (
          <p className="mx-auto inline-flex rounded-full bg-accent px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-accent-foreground shadow-[var(--shadow-pop)]" data-testid="carry-badge">
            ⭐ Erro de um tema anterior · tem de ficar certo
          </p>
        ) : (
          <p className="text-xs font-extrabold uppercase tracking-wide text-primary">
            Provinha sem ajuda
          </p>
        )}
        <h2 className="mt-1 font-display text-xl font-bold">
          {question.kind === "scene"
            ? "O que dirias nesta cena?"
            : question.kind === "translate"
              ? wantsPortuguese ? "Como se diz em português?" : "Como se diz em inglês?"
              : "Ouve e diz o significado"}
        </h2>
      </div>

      {question.kind === "scene" && question.scene ? (
        <ClassOneScene scene={question.scene} sourceId={question.sourceId} large />
      ) : question.kind === "translate" ? (
        <div className="class-one-translation-prompt" data-source-lang={question.promptLang} data-testid="quiz-audio-only">
          <button
            type="button"
            className="class-one-audio-prompt"
            aria-label={question.promptLang === "en" ? "Ouvir outra vez em inglês" : "Ouvir outra vez em português"}
            onClick={() => setReplayPrompt(value => value + 1)}
          >
            <span aria-hidden="true">{question.promptLang === "en" ? "🇺🇸" : p.locale === "br" ? "🇧🇷" : "🇲🇿"}</span>
            <Volume2 aria-hidden="true" />
          </button>
          <small>{question.promptLang === "en" ? "Ouve em inglês" : "Ouve em português"} · toca para repetir</small>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => speakSequence([{ text: question.english ?? "", lang: "en-US" }])}
          className="mx-auto grid h-28 w-28 place-items-center rounded-3xl border-2 border-primary/30 bg-card shadow-[var(--shadow-pop)]"
          aria-label="Ouvir expressão em inglês"
        >
          <Volume2 className="h-12 w-12 text-primary" />
        </button>
      )}

      <div className="rounded-2xl bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
        {question.kind === "scene"
          ? "Sem áudio da resposta, sem opções e sem tradução."
          : question.kind === "translate"
            ? "Só áudio: sem texto, sem tradução e sem opções."
            : "Responde em português com o significado que aprendeste."}
      </div>

      {wasCorrect !== null && (
        <div
          role="status"
          className={`flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 font-bold ${wasCorrect ? "border-success/40 bg-success/10 text-success" : "border-accent/40 bg-accent/10 text-accent-foreground"}`}
        >
          {wasCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
          {wasCorrect ? "Muito bem!" : question.carry ? "Esta volta daqui a pouco." : "Vamos rever isto no fim."}
        </div>
      )}
      {heard && <p className="text-center text-xs text-muted-foreground">Ouvi: “{heard}”</p>}
      {audioProblem && (
        <p role="alert" className="text-center text-xs text-muted-foreground">
          O áudio não arrancou. Tenta ouvir de novo antes de responder.
        </p>
      )}

      <div className="mt-auto flex flex-col items-center gap-2 pb-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-pressed={automatic}
          onClick={() => {
            unlockHandsFree(false);
            setAutomatic((value) => !value);
            setAutoRequest(0);
          }}
        >
          <Mic className="h-4 w-4" />
          {automatic ? "Microfone automático ligado" : "Ativar microfone automático"}
        </Button>
        {wasCorrect === null && (
          <MicButton
            key={turn}
            lang={targetLanguage}
            disabled={readyTurn !== turn}
            autoStart={automatic && readyTurn === turn ? autoRequest : 0}
            onResult={answer}
            compact
          />
        )}
      </div>
    </section>
  );
}

/** Replays only the original explanation clip of a seriously difficult word, then returns to the quiz. */
function ClassOneRefresher({ wordId, locale, onDone }: { wordId: string; locale: ReturnType<typeof useProgress>["locale"]; onDone: () => void }) {
  const owner = classOneWordTopic(wordId);
  const word = owner?.words.find((item) => item.id === wordId);
  const block = owner && word ? classOneTeacherBlock(owner.id, word, locale) : null;
  const [narration, setNarration] = useState({ elapsed: 0, duration: 0 });
  const [paused, setPaused] = useState(false);
  const [subtitles, setSubtitles] = useState(true);
  const [showProgress, setShowProgress] = useState(true);
  const [replay, setReplay] = useState(0);
  const [audioProblem, setAudioProblem] = useState(false);
  useEffect(() => {
    if (!block) { onDone(); return; }
    setAudioProblem(false);
    setPaused(false);
    setNarration({ elapsed: 0, duration: estimateStudioDuration(block.parts) });
    const stop = speakSequence(block.parts, { onEnd: onDone, onError: () => { setAudioProblem(true); setPaused(true); }, onProgress: setNarration });
    return () => stop();
  }, [wordId, replay]);
  if (!block || !owner) return null;
  return (
    <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto" data-class-one-refresher={wordId}>
      <p className="text-center text-xs font-extrabold uppercase tracking-wide text-primary">
        Vamos ouvir de novo este pedacinho
      </p>
      <ClassOneStudio
        topicId={owner.id}
        title={block.title}
        eyebrow="PEDACINHO DA EXPLICAÇÃO"
        scene={block.scene}
        parts={block.parts}
        elapsed={narration.elapsed}
        duration={narration.duration}
        paused={paused}
        subtitles={subtitles}
        showProgress={showProgress}
        onTogglePause={() => { if (paused) resumeSpeech(); else pauseSpeech(); setPaused((v) => !v); }}
        onReplay={() => setReplay((v) => v + 1)}
        onToggleSubtitles={() => setSubtitles((v) => !v)}
        onToggleProgress={() => setShowProgress((v) => !v)}
      />
      {audioProblem && <Button variant="secondary" onClick={() => setReplay(v => v + 1)}><Volume2 />Tentar ouvir de novo</Button>}
      <Button type="button" variant="ghost" size="sm" onClick={onDone}>Voltar aos exercícios</Button>
    </section>
  );
}

/** Practice keeps translation and accepts normal recognition tolerance; the article is only enforced in the unaided quiz. */
export function classOnePracticeMatches(heard: string[], answer: string, alternatives: string[]) {
  return (
    matchKind(heard, acceptedPractice(answer, alternatives)) !== "wrong" ||
    heard.some((item) => normalize(item) === normalize(answer))
  );
}
