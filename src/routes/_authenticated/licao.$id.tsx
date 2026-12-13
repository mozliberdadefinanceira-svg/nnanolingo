import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getCertificationGates } from "@/lib/level-exam.functions";
import { localAccountId, accountKey } from "@/lib/local-account";
import { LEVEL_EXAMS, isExamLevel } from "@/lib/level-exam";
import { Gamepad2, RotateCcw, X } from "lucide-react";
import { Celebrate } from "@/components/Celebrate";
import { sfx } from "@/lib/speech";
import { formatSpoken } from "@/lib/warmth";
import { Shell } from "@/components/Shell";
import { Session, drillSteps, lessonSteps, type SessionResult } from "@/components/Session";
import { LEVELS, topicLabel, type Word } from "@/lib/content";
import { lessonStartReview } from "@/lib/lesson-review";
import { scheduleReview, spokenToday, update, useProgress, topicUnlocked } from "@/lib/progress";
import { getPersonalItems, selectPersonalItems } from "@/lib/personal";
import { focusWords, injectFocus } from "@/lib/focus";
import { planAllows, requiredPlan } from "@/lib/plans";
import { recordTrialLesson } from "@/lib/free-trial.functions";
import { saveCurrentProgress } from "@/lib/cloud-sync";
import { PlanLock } from "@/components/PlanLock";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { grantedLesson } from "@/lib/student-controls";
import { ClassOneLesson } from "@/components/ClassOneLesson";
import { isGuidedTopic } from "@/lib/class-one-lessons";
import { EXERCISE_PASS, topicExamPassed } from "@/lib/certification";
import { Button } from "@/components/ui/button";
import { Mentor } from "@/components/Mentor";
import { PushPermissionCard } from "@/components/PushPermissionCard";

const topicById = (id: string) =>
  LEVELS.flatMap((level) => level.topics).find((topic) => topic.id === id);

export const Route = createFileRoute("/_authenticated/licao/$id")({
  head: ({ params }) => {
    const topic = topicById(params.id);
    const title = topic ? topicLabel(topic) : "Tema";
    return {
      meta: [
        { title: `${title} — NanoLingo` },
        {
          name: "description",
          content: "Ouve, repete e diz o significado: um tema curto de inglês americano por voz.",
        },
        { property: "og:title", content: `${title} — NanoLingo` },
        { property: "og:description", content: "Um tema prático de inglês americano por voz." },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: Lesson,
});

function Lesson() {
  const { id } = Route.useParams();
  const p = useProgress();
  const classNumber = Number(id.split(".")[0]);
  const boundary = classNumber === 13 || classNumber === 17 ? classNumber - 1 : null;
  const readGates = useServerFn(getCertificationGates);
  const gate = useQuery({
    queryKey: ["certification-gates", localAccountId()],
    enabled: boundary !== null,
    networkMode: "always",
    queryFn: async () => {
      const key = accountKey("nanolingo:certification-gates", localAccountId());
      if (!navigator.onLine) {
        const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
        return Array.isArray(saved) ? saved.filter((n): n is number => n === 12 || n === 16) : [];
      }
      const approved = await readGates();
      localStorage.setItem(key, JSON.stringify(approved));
      return approved;
    },
  });
  const nav = useNavigate();
  const topic = topicById(id);
  const [steps] = useState(() =>
    topic
      ? lessonSteps(
          injectFocus(
            [...topic.words, ...selectPersonalItems(getPersonalItems(), 2)],
            focusWords(p),
            2,
          ),
          topic.combos,
        )
      : [],
  );
  const [reviewWords, setReviewWords] = useState<Word[] | null>(null);
  const [reviewDone, setReviewDone] = useState(false);
  const [done, setDone] = useState<SessionResult | null>(null);
  const [run, setRun] = useState(0);
  const access = useLessonAccess();
  const recordTrial = useServerFn(recordTrialLesson), client = useQueryClient();
  useEffect(() => { setReviewWords(null); setReviewDone(false); }, [id]);
  useEffect(() => {
    if (reviewWords === null && access.data) setReviewWords(lessonStartReview(p, id));
  }, [p, id, access.data, reviewWords]);
  const trialCanEnter = grantedLesson(access.data, id, access.now.getTime()) && topicUnlocked(p, id);
  useEffect(() => {
    if (!access.data?.trial || !trialCanEnter || !navigator.onLine) return;
    let active = true;
    void saveCurrentProgress().then(() => recordTrial({ data: { topicId: id } })).then(() => { if (active) void client.invalidateQueries({ queryKey: ["lesson-access"] }); }).catch(() => undefined);
    return () => { active = false; };
  }, [id, access.data?.trial?.class_number, trialCanEnter]);
  if (!topic)
    return (
      <Shell>
        <p>Tema não encontrado.</p>
      </Shell>
    );
  if (access.isPending)
    return (
      <Shell>
        <p role="status" className="p-8 text-center text-muted-foreground">
          A verificar o teu plano…
        </p>
      </Shell>
    );
  if (access.error)
    return (
      <Shell>
        <p role="alert">{access.error.message}</p>
      </Shell>
    );
  if (!access.data?.isAdmin && boundary !== null && !gate.data?.includes(boundary))
    return (
      <Shell>
        <p>{gate.isPending ? "A verificar a defesa…" : `Aprova a defesa do ${isExamLevel(boundary) ? LEVEL_EXAMS[boundary].label : "nível anterior"} para abrir esta classe.`}</p>
        {!gate.isPending && <Link to="/exame/$level" params={{ level: String(boundary) }} className="font-bold text-primary">Ir ao exame →</Link>}
      </Shell>
    );
  const need = access.data?.trial && Number(id.split(".")[0]) !== access.data.trial.class_number ? "basic" : requiredPlan(id, p.profile?.level);
  const granted = grantedLesson(access.data, id, access.now.getTime());
  if (!access.data?.isAdmin && access.data?.paidPlan === "free" && access.data.trial?.revoked_at && need !== "free") return <PlanLock need="basic" title="Retoma a tua aprendizagem" level={p.profile?.level} notice={access.data.trial.revocation_reason} />;
  if (
    !access.data?.isAdmin &&
    need !== "free" &&
    !granted &&
    !planAllows(access.data?.paidPlan ?? "free", id, p.profile?.level)
  )
    return (
      <PlanLock
        need={need}
        level={p.profile?.level}
        title={`${topic.emoji} ${topicLabel(topic)}`}
      />
    );
  if (!access.data?.isAdmin && !(granted && !access.data?.trial) && !topicUnlocked(p, id))
    return (
      <Shell>
        <p>Este tema ainda está fechado.</p>
        <Link to="/" className="text-primary underline">
          Voltar
        </Link>
      </Shell>
    );

  const allWords = [...topic.words, ...getPersonalItems(), ...focusWords(p)];
  const wordsFor = (ids: string[]) =>
    ids
      .map((wordId) => allWords.find((word) => word.id === wordId))
      .filter((word): word is Word => !!word);
  const unlock = () =>
    update((q) => {
      const day = new Date().toISOString().slice(0, 10);
      const todayTopics = q.topicDays?.[day] ?? [];
      return {
        ...q,
        topicsDone: q.topicsDone.includes(id) ? q.topicsDone : [...q.topicsDone, id],
        topicDays: { ...q.topicDays, [day]: todayTopics.includes(id) ? todayTopics : [...todayTopics, id] },
      };
    });
  const finish = (result: SessionResult) => {
    const passed = topicExamPassed(result);
    if (passed) { sfx("win"); unlock(); }
    setDone(result);
    scheduleReview(result.struggledIds);
  };
  const restart = () => { setDone(null); setRun((value) => value + 1); };

  return (
    <Shell nav={false} fullScreen={!done}>
      <div className="mb-2 flex h-7 shrink-0 items-center gap-3">
        <Link to="/" aria-label="Sair">
          <X />
        </Link>
        <h1 className="font-display text-lg font-bold">
          {topic.emoji} {topicLabel(topic)}
        </h1>
      </div>

      {done ? (
        topicExamPassed(done) ? (
        <Celebrate
          emoji={done.struggledIds.length === 0 ? "🏆" : "💪"}
          seed={done.correct}
          title={
            done.struggledIds.length === 0 ? "Tema conquistado!" : "Tema concluído, com garra!"
          }
          stats={[
            { label: "acertos", value: String(done.correct) },
            { label: "XP hoje", value: `+${done.correct * 10}` },
            { label: "falado hoje", value: formatSpoken(spokenToday(p)) },
          ]}
        >
          <PushPermissionCard eligible />
          {topic.homework && (
            <p className="w-full max-w-sm rounded-2xl border-2 border-primary/40 bg-primary/10 px-4 py-3 text-left text-sm">
              <span className="font-bold">📝 Missão prática</span>
              <br />
              {topic.homework}
            </p>
          )}
          <p className="text-muted-foreground">
            {isGuidedTopic(id)
              ? "Passaste a provinha: o próximo tema está aberto. Noutro dia terás uma revisão rápida."
              : "O próximo tema já está aberto para ti."}
          </p>
          {done.struggledIds.length > 0 && (
            <>
              <p className="text-sm text-muted-foreground">
                Guardámos estas com carinho para uma revisão suave:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {wordsFor(done.struggledIds).map((word) => (
                  <span
                    key={word.id}
                    className="rounded-full bg-secondary px-3 py-1 text-sm font-bold text-secondary-foreground"
                  >
                    {word.en}
                  </span>
                ))}
              </div>
              <Link
                to="/revisao"
                className="flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl border-2 border-primary py-3 font-bold text-primary"
              >
                <RotateCcw className="h-5 w-5" />
                Rever agora (opcional)
              </Link>
            </>
          )}
          <button
            onClick={() => nav({ to: "/" })}
            className="w-full max-w-sm rounded-2xl bg-primary py-4 font-bold text-primary-foreground"
          >
            Continuar a trilha
          </button>
        </Celebrate>
        ) : (
          <section className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
            <Mentor crop="half" emotion="support" />
            <h2 className="font-display text-3xl font-bold">Não desanimes — falta só um pouquinho!</h2>
            <p className="font-display text-5xl font-bold text-primary">{Math.round((done.correct / Math.max(done.total, 1)) * 100)}%</p>
            <p className="max-w-sm text-muted-foreground">Precisas de {Math.round(EXERCISE_PASS * 100)}% para passar. Desta vez o próximo tema continua fechado; recomeça com calma e aprende tudo de novo.</p>
            <Button size="lg" className="w-full max-w-sm" onClick={restart}><RotateCcw />Recomeçar o tema</Button>
            <Button asChild variant="outline" className="w-full max-w-sm"><Link to="/">Aprender mais tarde</Link></Button>
            <Button asChild variant="secondary" className="w-full max-w-sm"><Link to="/jogos"><Gamepad2 />Ir para os jogos</Link></Button>
          </section>
        )
      ) : reviewWords === null ? (
        <p role="status">A preparar a revisão…</p>
      ) : !reviewDone && reviewWords.length ? (
        <section className="flex min-h-0 flex-1 flex-col">
          <h2 className="mb-2 font-display text-lg font-bold">Revisão antes da aula · {reviewWords.length} itens</h2>
          <p className="mb-3 text-sm text-muted-foreground">Vamos recordar um pouco do que já aprendeste antes do tema novo.</p>
          <Session compact initial={drillSteps(reviewWords)} onFinish={() => setReviewDone(true)} />
        </section>
      ) : isGuidedTopic(id) ? (
        <ClassOneLesson
          key={run}
          topic={topic}
          locale={p.locale}
          returning={p.topicsDone.some(isGuidedTopic)}
          onFinish={finish}
        />
      ) : (
        <Session key={run} handsFree compact topicExam initial={steps} onFinish={finish} />
      )}
    </Shell>
  );
}
