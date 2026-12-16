import { useEffect, useRef, useState } from "react";
import { Mic, Volume2, RotateCcw, Check, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Mascot } from "@/components/Mentor";
import { useVoiceCapture } from "@/hooks/use-voice-capture";
import { speakSequence, cancelSpeech, matchKind, normalize, speechLang } from "@/lib/speech";
import { interviewAnswer, type Activity } from "@/lib/assessment-content";
import { EXAM_REPLAYS, type RoundResult } from "@/lib/certification";
import { setVoiceScope } from "@/lib/voice-audio";
import type { Locale } from "@/lib/content";
import { ptAnswers } from "@/lib/content";
import { explanations } from "@/lib/explain";
import { Input } from "@/components/ui/input";
import { recordAnswer } from "@/lib/progress";

export function AssessmentRound({
  activities,
  locale,
  exam = false,
  onFinish,
  onCorrections,
}: {
  activities: Activity[];
  locale: Locale;
  exam?: boolean;
  onFinish: (result: RoundResult) => void;
  onCorrections?: (items: string[]) => void;
}) {
  const [started, setStarted] = useState(false),
    [index, setIndex] = useState(0),
    [selected, setSelected] = useState<string | null>(null),
    [pieces, setPieces] = useState<number[]>([]),
    [ready, setReady] = useState(false),
    [audioError, setAudioError] = useState(false),
    [seconds, setSeconds] = useState(0),
    [replays, setReplays] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null), [written, setWritten] = useState(""), [translation, setTranslation] = useState(false);
  const corrections = useRef<string[]>([]), answerCorrect = useRef(true), translating = useRef(false), readingCorrection = useRef(false);
  const gapWord = useRef(false);
  const score = useRef(0),
    turn = useRef(0),
    submitted = useRef(false),
    selection = useRef(true),
    timer = useRef<ReturnType<typeof setInterval> | null>(null),
    lastHeard = useRef<string[]>([]);
  const mic = useVoiceCapture();
  const capture = useRef(mic.capture),
    abort = useRef(mic.abort);
  capture.current = mic.capture;
  abort.current = mic.abort;
  const a = activities[index];
  useEffect(() => {
    setVoiceScope(activities[0]?.topics.every(id => id.startsWith("1.")) ? "greetings" : null);
    return () => setVoiceScope(null);
  }, []);
  function clearTimer() {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  }
  const finishAnswer = useRef<(heard: string[], forced?: boolean) => void>(() => {});
  function advance() {
    if (index + 1 === activities.length) {
      onCorrections?.(corrections.current);
      onFinish({ correct: score.current, total: activities.length, answered: index + 1 });
    } else setIndex((i) => i + 1);
  }
  finishAnswer.current = (heard, forced = false) => {
    if (!a || submitted.current) return;
    submitted.current = true;
    clearTimer();
    abort.current();
    setReady(false);
    const portuguese =
      /\b(estou|obrigad[oa]|meu nome|moro|nao|entendo|isto|aquilo|voce|por favor)\b/i;
    const validHeard =
      a.target === "en" && !translating.current ? heard.filter((h) => !portuguese.test(normalize(h))) : heard;
    const spoken =
      validHeard.some((h) => interviewAnswer(a.audio ?? a.prompt, h)) ||
      matchKind(validHeard, gapWord.current ? [a.correctOption ?? ""] : translating.current ? ptAnswers(a.word) : a.accepted) !== "wrong";
    if (readingCorrection.current) { advance(); return; }
    const correct = !forced && selection.current && answerCorrect.current && ((a.kind === "choose" && !a.requireRead) || spoken);
    if (correct && gapWord.current) {
      gapWord.current = false; submitted.current = false; selection.current = true; openMic(turn.current); return;
    }
    if (correct && a.translateAfter && !translating.current && !exam) {
      translating.current = true; setTranslation(true); submitted.current = false; openMic(turn.current); return;
    }
    if (correct) score.current++;
    if (!exam) recordAnswer(a.word.id, correct);
    if (!correct) {
      corrections.current.push(`${a.prompt}: ${a.word.en}`);
      if (!exam) {
        setFeedback(a.explanation ?? explanations(a.word.en, heard[0] ?? "")[0] ?? `A resposta correta é “${a.correctOption ?? a.word.en}”: ${a.word.pt}.`);
        return;
      }
    }
    advance();
  };
  function openMic(currentTurn: number) {
    if (!a || currentTurn !== turn.current || submitted.current) return;
    setReady(true);
    setSeconds(a.seconds);
    lastHeard.current = [];
    clearTimer();
    let left = a.seconds;
    timer.current = setInterval(() => {
      left--;
      setSeconds(left);
      if (left <= 0) finishAnswer.current(lastHeard.current, lastHeard.current.length === 0);
    }, 1000);
    void capture
      .current(speechLang(translating.current ? "pt" : a.target, locale), { maxMs: a.seconds * 1000, retry: false })
      .then((heard) => {
        if (currentTurn !== turn.current || submitted.current) return;
        lastHeard.current = heard;
        if (heard.length) finishAnswer.current(heard);
        else if (mic.lastOutcome() === "no-speech") finishAnswer.current([], true);
      });
  }
  function play(currentTurn: number) {
    if (!a) return;
    setAudioError(false);
    setReady(false);
    clearTimer();
    abort.current();
    if (!a.audio) {
      openMic(currentTurn);
      return;
    }
    speakSequence(
      (a.audioParts ?? [a.audio]).map((text) => ({
        text,
        lang: "en-US",
        brisk: true,
        natural: true,
      })),
      {
        onEnd: () => openMic(currentTurn),
        onError: () => {
          if (currentTurn === turn.current) setAudioError(true);
        },
      },
    );
  }
  useEffect(() => {
    if (!started || !a) return;
    const currentTurn = ++turn.current;
    submitted.current = false;
    selection.current = true;
    setSelected(null);
    setFeedback(null); setWritten(""); setTranslation(false); translating.current = false; readingCorrection.current = false; answerCorrect.current = true;
    gapWord.current = a.kind === "gap" && !a.options;
    setPieces([]);
    setReplays(0);
    setReady(false);
    setAudioError(false);
    setSeconds(0);
    if (!["build", "gap", "choose", "listen-choice"].includes(a.kind)) play(currentTurn);
    else if (gapWord.current) openMic(currentTurn);
    else if (a.kind === "listen-choice")
      speakSequence(
        (a.audioParts ?? [a.audio ?? ""]).map((text) => ({ text, lang: "en-US", brisk: true })),
        { onEnd: () => setReady(true), onError: () => setAudioError(true) },
      );
    return () => {
      turn.current++;
      clearTimer();
      abort.current();
      cancelSpeech();
    };
    // Each question owns its playback, capture and deadline.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, started]);
  if (!a) return <p>Não há perguntas disponíveis.</p>;
  if (!started)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <Mascot crop="half" className="h-32 w-28" />
        <Button size="lg" onClick={() => setStarted(true)}>
          Começar · {activities.length} perguntas
        </Button>
      </div>
    );
  const audioOnly = a.kind === "reply" || a.kind === "listen-choice";
  const chosen = (a.tokens ?? []).filter((_, i) => pieces.includes(i));
  const assembled = pieces.map((i) => a.tokens?.[i] ?? "").join(" ");
  const needsSelection = ["build", "gap", "listen-choice"].includes(a.kind);
  function choose(option: string) {
    setSelected(option);
    selection.current = option === a?.correctOption;
    if (a?.kind === "choose" && !a.requireRead) finishAnswer.current([]);
    else if (a?.kind === "choose") {
      if (!selection.current && !exam) {
        answerCorrect.current = false; submitted.current = true;
        recordAnswer(a.word.id, false);
        setFeedback(a.explanation ?? `A resposta correta é “${a.correctOption ?? a.word.en}”.`);
      } else openMic(turn.current);
    }
  }
  return (
    <section
      className="flex flex-1 flex-col gap-5"
      aria-label="Pergunta do exercício"
      data-activity-id={a.id}
    >
      <div className="flex items-center justify-between text-sm font-bold">
        <span>
          {index + 1} / {activities.length}
        </span>
        <span className="flex items-center gap-1 text-muted-foreground">
          <Timer className="size-4" />
          {seconds > 0 ? `${seconds}s` : "—"}
        </span>
      </div>
      <progress className="h-2 w-full accent-primary" max={activities.length} value={index} />
      <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        {a.passage && <p className="w-full border-y border-border py-4 text-left leading-7">{a.passage}</p>}
        <Mascot crop="half" className="h-32 w-28" />
        {audioOnly ? (
          <Volume2 className="size-10 text-primary" />
        ) : (
          <h2 className="font-display text-2xl font-bold">{a.prompt}</h2>
        )}
        {a.kind === "conversation" && (
          <p className="text-xs text-muted-foreground">
            Conversa · troca{" "}
            {index < 8
              ? ((index - 4) % 4) + 1
              : index < 14
                ? ((index - 10) % 4) + 1
                : ((index - 16) % 4) + 1}{" "}
            de 4
          </p>
        )}
        {a.gap && <p className="text-xl font-bold">{a.gap}</p>}
        {translation && <p className="font-bold">Agora traduz a frase para português.</p>}
        {feedback && <div role="alert" className="w-full space-y-3 border-l-4 border-destructive bg-destructive/10 p-4 text-left">
          <p className="font-bold text-destructive">Sem ponto nesta pergunta</p><p>{feedback}</p><p className="font-semibold">{a.kind === "choose" ? a.correctOption : a.word.en}</p>
          <Button onClick={() => { setFeedback(null); submitted.current = false; readingCorrection.current = true; translating.current = false; setTranslation(false); openMic(turn.current); }}><Mic />Ler a resposta em voz alta</Button>
          <Button variant="ghost" onClick={advance}>Continuar</Button>
        </div>}
        {a.tokens && (
          <>
            <div
              className="flex min-h-16 w-full flex-wrap items-center justify-center gap-2 border-b-2 border-primary p-2"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const i = Number(e.dataTransfer.getData("text/plain"));
                if (Number.isInteger(i) && a.tokens?.[i] && !pieces.includes(i))
                  setPieces((v) => [...v, i]);
              }}
              aria-label="Frase montada"
            >
              {pieces.map((i) => (
                <Button
                  key={i}
                  variant="secondary"
                  onClick={() => setPieces((v) => v.filter((x) => x !== i))}
                >
                  {a.tokens?.[i]}
                </Button>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {a.tokens.map((token, i) => (
                <span
                  draggable={!pieces.includes(i)}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
                  key={i}
                >
                  <Button
                    disabled={pieces.includes(i) || ready}
                    variant="outline"
                    onClick={() => setPieces((v) => [...v, i])}
                  >
                    {token}
                  </Button>
                </span>
              ))}
            </div>
          </>
        )}
        {a.options && !feedback && (
          <div className="grid w-full gap-2 sm:grid-cols-2">
            {a.options.map((option) => (
              <Button
                key={option}
                variant={selected === option ? "default" : "outline"}
                className="h-auto min-h-12 whitespace-normal py-3"
                disabled={submitted.current || (a.kind === "listen-choice" && !ready) || mic.on || ready && a.kind === "choose"}
                onClick={() => choose(option)}
              >
                {option}
              </Button>
            ))}
          </div>
        )}
        {a.kind === "gap" && !a.options && !feedback && <Input aria-label="Palavra que falta" value={written} onChange={e => { setWritten(e.target.value); setSelected(e.target.value); selection.current = normalize(e.target.value) === normalize(a.correctOption ?? ""); }} disabled={ready} />}
        {needsSelection && !mic.on && !feedback && (
          <Button
            disabled={
              submitted.current ||
              (ready && a.kind !== "listen-choice") ||
              (a.kind === "build" ? !chosen.length : !selected)
            }
            onClick={() => {
              if (a.kind === "build")
                selection.current = normalize(assembled) === normalize(a.word.en);
              if (!selection.current && !exam) {
                submitted.current = true; answerCorrect.current = false;
                recordAnswer(a.word.id, false);
                setFeedback(a.explanation ?? explanations(a.word.en)[0] ?? `A frase correta é “${a.word.en}”.`); return;
              }
              gapWord.current = false;
              setSelected(assembled);
              openMic(turn.current);
            }}
          >
            <Check />
            Montado · falar
          </Button>
        )}
        {a.audio && (!exam || replays < EXAM_REPLAYS) && !submitted.current && !audioError && (
          <Button
            variant="ghost"
            aria-label="Ouvir mais uma vez"
            onClick={() => {
              setReplays((r) => r + 1);
              if (a.kind === "listen-choice")
                speakSequence(
                  (a.audioParts ?? [a.audio ?? ""]).map((text) => ({
                    text,
                    lang: "en-US",
                    brisk: true,
                  })),
                  { onEnd: () => setReady(true), onError: () => setAudioError(true) },
                );
              else play(turn.current);
            }}
          >
            <Volume2 />
            Ouvir mais uma vez
          </Button>
        )}
        {audioError && (
          <div role="alert">
            <p>Não foi possível ouvir. O microfone continua fechado.</p>
            <Button
              variant="outline"
              onClick={() => {
                if (!exam || replays < EXAM_REPLAYS) {
                  setReplays((r) => r + 1);
                  play(turn.current);
                }
              }}
              disabled={exam && replays >= EXAM_REPLAYS}
            >
              <RotateCcw />
              Tentar áudio novamente
            </Button>
          </div>
        )}
        {a.kind !== "choose" && (
          <div className="flex items-center gap-2 text-primary">
            <Mic
              className={mic.on && mic.ready ? "size-8 animate-pulse motion-reduce:animate-none" : "size-8"}
            />
            <span>{mic.on ? (mic.ready ? (a.target === "en" ? "🇺🇸" : "🇵🇹") : "A abrir o microfone…") : "A aguardar"}</span>
          </div>
        )}
        {mic.message && (
          <p role="alert" className="text-sm text-destructive">
            {mic.message}
          </p>
        )}
        {mic.error && ready && (
          <div className="w-full space-y-2"><Button variant="outline" onClick={() => openMic(turn.current)}>Tentar microfone</Button><Input aria-label="Resposta escrita" value={written} onChange={e => setWritten(e.target.value)} /><Button onClick={() => finishAnswer.current([written])}>Enviar resposta escrita</Button></div>
        )}
      </div>
    </section>
  );
}
