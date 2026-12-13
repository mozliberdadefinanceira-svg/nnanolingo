import { LegacyAssessment } from "@/components/LegacyAssessment";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { AssessmentRound } from "@/components/AssessmentRound";
import { exerciseActivities } from "@/lib/assessment-content";
import { checkpointUnlocked, markCheckpoint, useProgress, type Checkpoint } from "@/lib/progress";
import { roundPassed, type RoundResult } from "@/lib/certification";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { Celebrate } from "@/components/Celebrate";
export const Route = createFileRoute("/_authenticated/avaliacao/$level/$part")({
  head: ({ params }) => {
    const title = `Exercício ${params.part === "meio" ? "1" : "2"} · Classe ${params.level} — NanoLingo`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: "Frases, escolhas e entrevista por voz com o conteúdo aprendido.",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: "Exercício completo por voz, com aprovação a partir de 85%.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ExerciseEntry,
});
function Exercise() {
  const { level, part: raw } = Route.useParams();
  const n = Number(level),
    part: Checkpoint = raw === "final" ? "final" : "meio";
  const p = useProgress(),
    admin = !!useLessonAccess().data?.isAdmin;
  const [result, setResult] = useState<RoundResult | null>(null),
    [run, setRun] = useState(0);
  const [activities, setActivities] = useState(() => exerciseActivities(n, part, p.locale));
  if (!activities.length || (!checkpointUnlocked(p, n, part) && !admin))
    return (
      <Shell>
        <p>Conclui os temas anteriores para abrir este exercício.</p>
        <Link to="/">Voltar</Link>
      </Shell>
    );
  return (
    <Shell nav={false}>
      <header className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">
          Exercício {part === "meio" ? 1 : 2} · Classe {n}
        </h1>
        <Link to="/">Sair</Link>
      </header>
      {result ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          {roundPassed(result) && <Celebrate title="Aprovado!" stats={[]} />}
          <h2 className="font-display text-3xl font-bold">
            {roundPassed(result) ? "Exercício aprovado" : "Ainda não aprovado"}
          </h2>
          <p>
            {result.correct}/{result.total} · {Math.round((result.correct / result.total) * 100)}%
          </p>
          <p className="text-muted-foreground">
            {roundPassed(result)
              ? part === "meio"
                ? "Os próximos temas estão abertos."
                : "O encontro com o professor está aberto. Depois dele vem o exame."
              : "Precisas de concluir tudo e acertar pelo menos 85%."}
          </p>
          <Button
            onClick={() => {
              setActivities(exerciseActivities(n, part, p.locale));
              setResult(null);
              setRun((v) => v + 1);
            }}
          >
            Refazer exercício
          </Button>
          <Link to="/">Voltar à trilha</Link>
          {part === "final" && roundPassed(result) && <Link to="/professor/$level" params={{ level }} className="font-bold text-primary">Encontrar o professor →</Link>}
        </div>
      ) : (
        <AssessmentRound
          key={run}
          activities={activities}
          locale={p.locale}
          onFinish={(r) => {
            markCheckpoint(n, part, r);
            setResult(r);
          }}
        />
      )}
    </Shell>
  );
}

function ExerciseEntry() {
  const { level, part } = Route.useParams();
  return Number(level) >= 1 && Number(level) <= 16 ? <Exercise /> : <LegacyAssessment level={level} part={part} />;
}
