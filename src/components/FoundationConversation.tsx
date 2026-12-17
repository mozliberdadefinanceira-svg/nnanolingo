import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, MessagesSquare, Mic, Volume2 } from "lucide-react";
import { MicButton } from "@/components/Session";
import { SentenceOrder } from "@/components/SentenceOrder";
import { Button } from "@/components/ui/button";
import { CLASS_ONE_GENERIC } from "@/lib/class-one-lessons";
import { FOUNDATION_CONVERSATION_REPLY, foundationConversationTurns } from "@/lib/foundation-lessons";
import { useGreetingsAutoMic } from "@/lib/greetings-auto-mic";
import { classOnePracticeMatches } from "@/components/ClassOneQuiz";
import type { Locale } from "@/lib/content";
import { matchKind, speakSequence, speechLang, type SpokenPart } from "@/lib/speech";

type Stage = "listen" | "translate" | "reply" | "feedback";

/** A participated dialogue: understand the partner, form the reply and say it; one earlier exchange is recalled. */
export function FoundationConversation({
  topicId,
  locale,
  onFinish,
}: {
  topicId: string;
  locale: Locale;
  onFinish: () => void;
}) {
  const turns = foundationConversationTurns(topicId);
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>("listen");
  const [retryStage, setRetryStage] = useState<"translate" | "reply">("translate");
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [formed, setFormed] = useState(false);
  const [replyAudioDone, setReplyAudioDone] = useState(false);
  const [audioProblem, setAudioProblem] = useState(false);
  const [replay, setReplay] = useState(0);
  const [automatic] = useGreetingsAutoMic();
  const finished = useRef(false);
  const turn = turns[index];
  const lang = speechLang("pt", locale);
  const needsBuilding = index % 2 === 1;

  const advance = () => {
    setHeard(null);
    setFeedback(null);
    setFormed(false);
    setReplyAudioDone(false);
    if (index + 1 < turns.length) {
      setIndex((value) => value + 1);
      setStage("listen");
      return;
    }
    if (finished.current) return;
    finished.current = true;
    onFinish();
  };

  useEffect(() => {
    if (!turn && !finished.current) {
      finished.current = true;
      onFinish();
    }
  }, [turn, onFinish]);

  useEffect(() => {
    if (!turn) return;
    let parts: SpokenPart[] = [];
    let next = () => {};
    if (stage === "listen") {
      parts = [{ text: turn.partnerEn, lang: "en-US", natural: true, speaker: "teacher" }];
      next = () => setStage("translate");
    } else if (stage === "reply" && (!needsBuilding || formed)) {
      parts = [{ text: FOUNDATION_CONVERSATION_REPLY, lang }];
      next = () => setReplyAudioDone(true);
    } else if (stage === "feedback") {
      parts = [{ text: feedback ? CLASS_ONE_GENERIC.correct : CLASS_ONE_GENERIC.wrongPractice, lang }];
      next = () => {
        setHeard(null);
        setFeedback(null);
        if (feedback) {
          if (retryStage === "translate") setStage("reply");
          else advance();
        } else setStage(retryStage);
      };
    } else return;
    setAudioProblem(false);
    const stop = speakSequence(parts, {
      onEnd: next,
      onError: () => setAudioProblem(true),
    });
    return () => stop();
  }, [stage, turn?.id, formed, needsBuilding, feedback, retryStage, replay, lang]);

  const answerTranslation = (alternatives: string[]) => {
    if (!turn || !alternatives.length || stage !== "translate") return;
    const ok = matchKind(alternatives, turn.acceptedPartnerPt) !== "wrong";
    setHeard(alternatives[0] ?? null);
    setRetryStage("translate");
    setFeedback(ok);
    setStage("feedback");
  };
  const answerReply = (alternatives: string[]) => {
    if (!turn || !alternatives.length || stage !== "reply") return;
    const ok = classOnePracticeMatches(alternatives, turn.replyEn, turn.acceptedReplyEn.slice(1));
    setHeard(alternatives[0] ?? null);
    setReplyAudioDone(false);
    setRetryStage("reply");
    setFeedback(ok);
    setStage("feedback");
  };
  const hearReply = () => {
    if (!turn) return;
    speakSequence([{ text: turn.replyEn, lang: "en-US", natural: true }], { onEnd: () => setReplyAudioDone(true), onError: () => setAudioProblem(true) });
  };

  if (!turn) return null;
  const translationTurn = stage === "translate" || (stage === "feedback" && retryStage === "translate");
  return (
    <section className="greetings-exercise flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-2" data-foundation-conversation={turn.id} data-conversation-stage={stage}>
      <div className="text-center">
        <p className="text-xs font-extrabold uppercase tracking-wide text-primary"><MessagesSquare className="mr-1 inline h-4 w-4" /> Conversa simulada</p>
        <h2 className="mt-1 font-display text-xl font-bold">Turno {index + 1} de {turns.length}</h2>
        <p className="text-xs text-muted-foreground">{turn.topicId === topicId ? "Tema atual" : `Recordar o tema ${turn.topicId}`}</p>
      </div>
      <div className="rounded-3xl border-2 border-primary/30 bg-card p-4 text-center">
        <p className="text-xs font-extrabold uppercase text-primary">A outra pessoa falou</p>
        <Button type="button" variant="secondary" className="mt-3" onClick={() => { setStage("listen"); setReplay((value) => value + 1); }}>
          <Volume2 /> Ouvir outra vez
        </Button>
        {stage !== "listen" && <p className="mt-3 font-display text-xl font-bold">{turn.partnerEn}</p>}
      </div>
      {translationTurn ? (
        <p className="text-center text-sm font-semibold">Diz em português o que ela disse.</p>
      ) : stage !== "listen" ? (
        <div className="rounded-2xl bg-secondary p-3 text-center">
          <p className="text-xs font-bold uppercase text-secondary-foreground/70">A tua resposta significa</p>
          <p className="mt-1 font-display text-lg font-bold text-secondary-foreground">{turn.replyPt}</p>
        </div>
      ) : null}
      {stage === "reply" && needsBuilding && !formed && <SentenceOrder sentence={turn.replyEn} onSolved={() => setFormed(true)} />}
      {stage === "reply" && (!needsBuilding || formed) && (
        <div className="flex justify-center">
          <Button type="button" variant="ghost" size="sm" onClick={hearReply}><Volume2 /> Ouvir a resposta para treinar</Button>
        </div>
      )}
      {heard && <p className="text-center text-xs text-muted-foreground">Ouvi: “{heard}”</p>}
      {feedback !== null && <p role="status" className="text-center font-bold">{feedback ? <><Check className="inline text-success" /> Muito bem!</> : "Vamos tentar esta parte outra vez."}</p>}
      {audioProblem && <Button type="button" variant="secondary" onClick={() => setReplay((value) => value + 1)}><Volume2 /> Tentar ouvir de novo</Button>}
      {(stage === "translate" || (stage === "reply" && replyAudioDone)) && (
        <div className="mt-auto flex flex-col items-center gap-2">
          <p className="text-center text-sm font-semibold"><Mic className="mr-1 inline h-4 w-4" /> {stage === "translate" ? "Fala em português" : "Fala em inglês"}</p>
          <MicButton
            key={`${turn.id}-${stage}-${replay}-${formed}`}
            lang={stage === "translate" ? lang : "en-US"}
            autoStart={automatic ? 1 : 0}
            onResult={stage === "translate" ? answerTranslation : answerReply}
            compact
          />
          <button type="button" className="text-xs text-muted-foreground underline-offset-2 hover:underline" onClick={() => stage === "translate" ? setStage("reply") : advance()}>
            Agora não posso falar · continuar <ArrowRight className="inline h-3 w-3" />
          </button>
        </div>
      )}
    </section>
  );
}
