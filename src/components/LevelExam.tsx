import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Award, Check, Clock, Headphones, LoaderCircle, Lock, Mic, Pause, Play, Send } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { EXAM_REPLAYS } from "@/lib/certification";
import { saveCurrentProgress } from "@/lib/cloud-sync";
import {
  AI_PARTS,
  EXAM_PARTS,
  LEVEL_EXAMS,
  OVERALL_PASS,
  PART_LABELS,
  PART_PASS,
  countWords,
  type ExamLevel,
  type ExamPart,
} from "@/lib/level-exam";
import { getLevelExam, submitExamPart } from "@/lib/level-exam.functions";
import { localAccountId } from "@/lib/local-account";
import { update, useProgress } from "@/lib/progress";
import { LEVELS } from "@/lib/content";
import { cancelSpeech, speakSequence } from "@/lib/speech";
import { useLessonAccess } from "@/lib/lesson-access-query";

type State = Awaited<ReturnType<typeof getLevelExam>>;
type Passage = State["exam"]["listening"][number];
type Result = Awaited<ReturnType<typeof submitExamPart>>;
const time = (iso: string) => new Date(iso).toLocaleString("pt-PT", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const classRange = (level: ExamLevel) => `${LEVEL_EXAMS[level].classes[0]}ª à ${level}ª Classe`;

export function LevelExam({ level }: { level: ExamLevel }) {
  const label = LEVEL_EXAMS[level].label;
  const fetchState = useServerFn(getLevelExam);
  const client = useQueryClient();
  const progress = useProgress();
  const finalTopics = LEVELS.find((l) => l.n === level)?.topics ?? [];
  const localFinished = finalTopics.length > 0 && finalTopics.every((t) => progress.topicsDone.includes(t.id));
  const [part, setPart] = useState<ExamPart | null>(null);
  const state = useQuery({
    queryKey: ["level-exam", level, localAccountId(), localFinished],
    refetchInterval: 30_000,
    queryFn: async () => {
      // The server reads the saved progress to confirm that the class is finished.
      // A fresh device must read cloud progress before it can write anything.
      if (localFinished) await saveCurrentProgress().catch(() => undefined);
      return fetchState({ data: { level } });
    },
  });
  const passedDefense = state.data?.defense.passed === true;
  useEffect(() => {
    // The approval lives on the server; this only opens the next class on this device.
    if (passedDefense)
      update((p) =>
        (p.defensesPassed ?? []).includes(level)
          ? p
          : { ...p, defensesPassed: [...(p.defensesPassed ?? []), level], examsPassed: [...new Set([...p.examsPassed, level])] },
      );
  }, [passedDefense, level]);

  return (
    <Shell nav={false}>
      <header className="mb-5 flex items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold">
          Exame do {label}
          {part ? ` · ${PART_LABELS[part]}` : ""}
        </h1>
        {part ? (
          <Button variant="ghost" onClick={() => setPart(null)}>Voltar</Button>
        ) : (
          <Link to="/">Sair</Link>
        )}
      </header>
      {state.isPending ? (
        <p role="status" className="flex items-center gap-2 text-muted-foreground"><LoaderCircle className="h-4 w-4 animate-spin" /> A carregar o exame…</p>
      ) : state.isError ? (
        <div className="space-y-3">
          <p role="alert">Não foi possível abrir o exame. Liga a internet e tenta novamente.</p>
          <Button onClick={() => void state.refetch()}>Tentar novamente</Button>
        </div>
      ) : part ? (
        <PartRunner
          key={part}
          level={level}
          part={part}
          state={state.data}
          onDone={() => void client.invalidateQueries({ queryKey: ["level-exam", level] })}
          onBack={() => setPart(null)}
        />
      ) : (
        <Hub level={level} state={state.data} onOpen={setPart} />
      )}
    </Shell>
  );
}

function Hub({ level, state, onOpen }: { level: ExamLevel; state: State; onOpen: (part: ExamPart) => void }) {
  const { summary, defense } = state;
  const admin = useLessonAccess().data?.isAdmin === true;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">
        Matéria da {classRange(level)}. Precisas de {PART_PASS}% em cada parte e {OVERALL_PASS}% de nota geral. Depois da parte de compreensão por voz vem a defesa, com 90%{admin ? "." : ", e só então o certificado."}
      </p>
      {!state.eligible && <p role="status" className="rounded-2xl bg-secondary p-3 text-sm font-semibold">Aprova os Exercícios 1 e 2 e o encontro com o professor para abrir o exame.</p>}
      <ul className="flex flex-col gap-3">
        {EXAM_PARTS.map((part) => {
          const s = summary.parts[part];
          const failed = s.best !== null && !s.passed;
          return (
            <li key={part} className="rounded-2xl border-2 border-border bg-card p-4">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold">{PART_LABELS[part]}</h2>
                  <p className="text-sm text-muted-foreground">
                    {AI_PARTS.includes(part) ? "Resposta livre, corrigida por IA" : "Corrigida automaticamente"}
                    {s.attemptsLeft !== null && !summary.passed ? ` · ${s.attemptsLeft} de 3 tentativas hoje` : ""}
                  </p>
                </div>
                <span className={`shrink-0 font-display text-xl font-bold ${s.best === null ? "text-muted-foreground" : s.passed ? "text-success" : "text-destructive"}`}>
                  {s.best === null ? "—" : `${s.best}%`}
                </span>
              </div>
              {failed && <p className="mt-2 text-sm font-semibold text-destructive">Reprovada: repete só esta parte.</p>}
              {s.best === null && s.feedback && <p role="status" className="mt-2 text-sm">{s.feedback}</p>}
              {s.retryAt && <p className="mt-2 flex items-center gap-1 text-sm"><Clock className="h-4 w-4" /> Podes repetir a partir de {time(s.retryAt)}.</p>}
              {!summary.passed && s.best !== null && s.best < OVERALL_PASS && s.feedback && <p className="mt-2 text-sm">{s.feedback}</p>}
              {!summary.passed && s.best !== null && s.best < OVERALL_PASS && s.topics.length > 0 && (
                <div className="mt-2 text-sm">
                  <p className="font-bold">Temas para rever</p>
                  <ul className="list-disc pl-5">{s.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
                </div>
              )}
              {s.open && state.eligible ? (
                <Button className="mt-3 w-full" variant={s.best === null ? "default" : "outline"} onClick={() => onOpen(part)}>
                  {s.best === null ? "Começar" : s.passed ? "Repetir para subir a nota geral" : "Repetir esta parte"}
                </Button>
              ) : s.passed ? (
                <p className="mt-2 flex items-center gap-1 text-sm font-bold text-success"><Check className="h-4 w-4" /> Aprovada</p>
              ) : s.attemptsLeft === 0 ? (
                <p className="mt-2 text-sm font-semibold">Limite de três tentativas por dia atingido. Volta amanhã.</p>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="rounded-2xl bg-secondary p-3 text-center font-bold">
        Nota geral: {summary.overall === null ? "—" : `${summary.overall}%`}
        {summary.overall !== null && !summary.passed && summary.overall < OVERALL_PASS && EXAM_PARTS.every((p) => summary.parts[p].passed) ? ` · faltam ${OVERALL_PASS}% para abrir a defesa` : ""}
      </p>
      <section className="border-y-2 border-accent py-4 text-center">
        <h2 className="font-display text-lg font-bold">Compreensão e argumentação por voz · 85%</h2>
        <p className="mt-2 text-sm">Texto, inferências e aplicação a uma situação nova, com respostas próprias.</p>
        {state.voice.score !== null && <p>{state.voice.score}% · {state.voice.feedback}</p>}
        {state.voice.passed && !admin ? <p className="font-bold text-success">Parte por voz aprovada ✓</p> : summary.passed || admin ? <Link to="/exame-voz/$level" params={{ level: String(level) }} className="mt-3 block font-bold text-primary">Começar parte por voz →</Link> : <p className="mt-2 text-muted-foreground">Abre depois das quatro partes.</p>}
      </section>
      <section className="rounded-2xl border-2 border-dashed border-primary p-4 text-center">
        <h2 className="flex items-center justify-center gap-2 font-display text-lg font-bold"><Mic className="h-5 w-5" /> Defesa por voz · 90%</h2>
        {defense.passed && !admin ? (
          <p className="mt-2 font-bold text-success">Defesa aprovada ✓ · {defense.score}% · Encerrada</p>
        ) : (!summary.passed || !state.voice.passed) && !admin ? (
          <p className="mt-2 flex items-center justify-center gap-1 text-sm text-muted-foreground"><Lock className="h-4 w-4" /> Abre depois de aprovares as quatro partes e a parte por voz.</p>
        ) : (
          <>
            {defense.score !== null && <p className="mt-2 text-sm">Última defesa: {defense.score}%. {defense.feedback}</p>}
            <Link to="/defesa/$level" params={{ level: String(level) }} className="mt-3 block font-bold text-primary">Ir à defesa por voz →</Link>
          </>
        )}
      </section>
      {!admin && <section className="rounded-2xl border-2 border-border p-4 text-center">
        <h2 className="flex items-center justify-center gap-2 font-display text-lg font-bold"><Award className="h-5 w-5" /> Certificado {state.label}</h2>
        {state.certificate ? (
          <Link to="/certificado/$code" params={{ code: state.certificate }} className="mt-3 block font-bold text-primary">Ver e baixar o certificado →</Link>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">Só é emitido depois de aprovares a defesa. Sem ele, a {LEVEL_EXAMS[level].next}ª Classe continua fechada.</p>
        )}
      </section>}
    </div>
  );
}

function PartRunner({ level, part, state, onDone, onBack }: { level: ExamLevel; part: ExamPart; state: State; onDone: () => void; onBack: () => void }) {
  const submitFn = useServerFn(submitExamPart);
  const [result, setResult] = useState<Result | null>(null);
  const submit = useMutation({
    mutationFn: (answers: string[]) => submitFn({ data: { level, part, answers } }),
    onSuccess: (value) => {
      setResult(value);
      onDone();
    },
    onError: () => onDone(),
  });
  if (result)
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <h2 className="font-display text-3xl font-bold">{result.passed ? "Parte aprovada" : "Parte reprovada"}</h2>
        <p className={`font-display text-5xl font-bold ${result.passed ? "text-success" : "text-destructive"}`}>{result.score}%</p>
        {result.feedback && <p className="text-left text-sm">{result.feedback}</p>}
        {!result.passed && <p className="text-sm">Podes repetir só esta parte daqui a duas horas. As partes aprovadas ficam guardadas.</p>}
        {result.topics.length > 0 && (
          <div className="w-full rounded-2xl bg-secondary p-3 text-left text-sm">
            <p className="font-bold">Temas para rever</p>
            <ul className="list-disc pl-5">{result.topics.map((topic) => <li key={topic}>{topic}</li>)}</ul>
          </div>
        )}
        <Button onClick={onBack}>Voltar ao exame</Button>
      </div>
    );
  const error = submit.isError ? (
    <p role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">
      {submit.error instanceof Error && submit.error.message ? submit.error.message : "Não foi possível enviar. Tenta novamente."}
    </p>
  ) : null;
  if (part === "listening" || part === "reading")
    return <ChoicePart listening={part === "listening"} passages={state.exam[part]} pending={submit.isPending} error={error} onSubmit={(answers) => submit.mutate(answers)} />;
  const tasks =
    part === "writing"
      ? state.exam.writing.map((task) => ({ title: task.title, prompt: task.prompt, minWords: task.minWords, target: `cerca de ${task.targetWords} palavras`, source: "" }))
      : [{ title: state.exam.mediation.title, prompt: state.exam.mediation.prompt, minWords: state.exam.mediation.minWords, target: "explica em inglês", source: state.exam.mediation.source }];
  return <FreePart draftKey={`${level}-${part}`} tasks={tasks} pending={submit.isPending} error={error} onSubmit={(answers) => submit.mutate(answers)} />;
}

function Audition({ text }: { text: string }) {
  const [plays, setPlays] = useState(0);
  const [playing, setPlaying] = useState(false);
  const stop = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => { stop.current?.(); cancelSpeech(); }, []);
  const limit = EXAM_REPLAYS + 1;
  const toggle = () => {
    if (playing) {
      stop.current?.();
      setPlaying(false);
      return;
    }
    setPlays((n) => n + 1);
    setPlaying(true);
    stop.current = speakSequence(
      text.split("\n").filter(Boolean).map((line) => ({ text: line, lang: "en-US", natural: true })),
      { onEnd: () => setPlaying(false), onError: () => setPlaying(false) },
    );
  };
  return (
    <div>
      <Button type="button" className="w-full py-6" onClick={toggle} disabled={!playing && plays >= limit}>
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        {playing ? "Parar audição" : plays === 0 ? "Começar audição" : plays < limit ? "Ouvir mais uma vez" : "Audições esgotadas"}
      </Button>
      <p className="mt-2 text-center text-xs text-muted-foreground">Podes ouvir {limit} vezes. Não há texto escrito.</p>
    </div>
  );
}

function ChoicePart({ listening, passages, pending, error, onSubmit }: { listening: boolean; passages: Passage[]; pending: boolean; error: React.ReactNode; onSubmit: (answers: string[]) => void }) {
  const total = passages.reduce((sum, passage) => sum + passage.questions.length, 0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const answered = Object.keys(answers).length;
  let index = 0;
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (answered === total) onSubmit(Array.from({ length: total }, (_, i) => answers[i] ?? ""));
      }}
    >
      {passages.map((passage) => (
        <section key={passage.title} className="rounded-3xl border-2 border-primary/20 bg-card p-4">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold">{listening && <Headphones className="h-5 w-5 text-primary" />}{passage.title}</h2>
          <div className="mt-3">
            {listening ? <Audition text={passage.text} /> : <p className="whitespace-pre-wrap text-sm leading-6">{passage.text}</p>}
          </div>
          {passage.questions.map((question) => {
            const i = index++;
            return (
              <fieldset key={question.prompt} className="mt-5">
                <legend className="font-bold">{i + 1}. {question.prompt}</legend>
                <div className="mt-2 flex flex-col gap-2">
                  {question.options.map((option) => (
                    <label key={option} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-3 text-sm ${answers[i] === option ? "border-primary bg-primary/10" : "border-border"}`}>
                      <input type="radio" name={`question-${i}`} className="mt-1" checked={answers[i] === option} onChange={() => setAnswers((current) => ({ ...current, [i]: option }))} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            );
          })}
        </section>
      ))}
      {error}
      <p role="status" className="text-center text-sm text-muted-foreground">{answered} de {total} respondidas. Depois de enviar, não podes alterar.</p>
      <Button type="submit" size="lg" disabled={answered !== total || pending}>
        {pending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />} Enviar respostas
      </Button>
    </form>
  );
}

type FreeTask = { title: string; prompt: string; minWords: number; target: string; source: string };
function FreePart({ draftKey, tasks, pending, error, onSubmit }: { draftKey: string; tasks: FreeTask[]; pending: boolean; error: React.ReactNode; onSubmit: (answers: string[]) => void }) {
  // Drafts stay in this tab and belong to the signed-in account only.
  const storageKey = `nanolingo:exam-draft:${localAccountId() ?? "guest"}:${draftKey}`;
  const [texts, setTexts] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved) && saved.length === tasks.length && saved.every((t) => typeof t === "string")) return saved;
    } catch {
      /* A broken draft is simply ignored. */
    }
    return tasks.map(() => "");
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(texts));
    } catch {
      /* Private mode: the text still lives on the screen. */
    }
  }, [storageKey, texts]);
  const ready = tasks.every((task, i) => countWords(texts[i] ?? "") >= task.minWords);
  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (ready) onSubmit(texts);
      }}
    >
      {tasks.map((task, i) => {
        const words = countWords(texts[i] ?? "");
        return (
          <section key={task.title} className="rounded-3xl border-2 border-primary/20 bg-card p-4">
            <h2 className="font-display text-xl font-bold">{task.title}</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{task.prompt}</p>
            {task.source && <p className="mt-3 whitespace-pre-wrap rounded-2xl bg-secondary/60 p-3 text-sm leading-6">{task.source}</p>}
            <label htmlFor={`exam-text-${i}`} className="mt-4 block text-sm font-bold">A tua resposta em inglês</label>
            <textarea
              id={`exam-text-${i}`}
              value={texts[i] ?? ""}
              onChange={(event) => setTexts((current) => current.map((text, j) => (j === i ? event.target.value : text)))}
              className="mt-2 min-h-64 w-full rounded-2xl border-2 border-border bg-background p-4 leading-6 outline-hidden focus:border-primary"
              placeholder="Write in your own words…"
              maxLength={6000}
              disabled={pending}
            />
            <p className="mt-2 text-xs text-muted-foreground">{words} {words === 1 ? "palavra" : "palavras"} · {task.target} · mínimo {task.minWords}</p>
          </section>
        );
      })}
      {error}
      <p className="text-center text-sm text-muted-foreground">A correção é feita por IA e conta como uma das três tentativas de hoje.</p>
      <Button type="submit" size="lg" disabled={!ready || pending}>
        {pending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        {pending ? "A corrigir o teu texto…" : "Enviar para correção"}
      </Button>
    </form>
  );
}
