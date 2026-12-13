import { LegacyExam } from "@/components/LegacyExam";
import { LevelExam } from "@/components/LevelExam";
import { isExamLevel } from "@/lib/level-exam";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { AssessmentRound } from "@/components/AssessmentRound";
import { examActivities } from "@/lib/assessment-content";
import { LEVELS } from "@/lib/content";
import {
  checkpointDone,
  examPhaseDone,
  examDone,
  markExamPhase,
  levelUnlocked,
  useProgress,
} from "@/lib/progress";
import { roundPassed, type RoundResult } from "@/lib/certification";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { Celebrate } from "@/components/Celebrate";
import { ClassExamGate } from "@/components/ClassExamGate";
export const Route = createFileRoute("/_authenticated/exame/$level")({
  head: ({ params }) => {
    const n = Number(params.level);
    const advanced = isExamLevel(n);
    const title = advanced ? `Exame do ${n === 12 ? "B1" : "B2"} — NanoLingo` : `Exame em três fases · Classe ${params.level} — NanoLingo`;
    return {
      meta: [
        { title },
        {
          name: "description",
          content: advanced ? "Exame de nível com escuta, leitura, escrita e mediação, seguido de defesa oral e certificado." : "Montagem e fala, compreensão oral e conversa: três fases sem IA.",
        },
        { property: "og:title", content: title },
        {
          property: "og:description",
          content: advanced ? "80% em cada parte, 85% geral e 90% na defesa oral para conquistar o certificado NanoLingo." : "Exame por voz com três fases e aprovação mínima de 85% em cada uma.",
        },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  validateSearch: (search: Record<string, unknown>): { avancar?: boolean } => (search["avancar"] === true || search["avancar"] === "1" || search["avancar"] === 1 ? { avancar: true } : {}),
  component: ExamEntry,
});
function Exam() {
  const n = Number(Route.useParams().level),
    p = useProgress(),
    admin = !!useLessonAccess().data?.isAdmin;
  const [phase, setPhase] = useState<1 | 2 | 3 | null>(null),
    [result, setResult] = useState<RoundResult | null>(null),
    [run, setRun] = useState(0);
  const allDone = LEVELS.find((l) => l.n === n)?.topics.every((t) => p.topicsDone.includes(t.id));
  const [activities, setActivities] = useState(() => examActivities(n, 1, p.locale));
  const [corrections, setCorrections] = useState<string[]>([]);
  if (!LEVELS.some((l) => l.n === n) || (!levelUnlocked(p, n) && !admin))
    return (
      <Shell>
        <p>Exame indisponível.</p>
        <Link to="/">Voltar</Link>
      </Shell>
    );
  const labels = ["Montar e completar", "Ouvir e responder", "Tradução e conversa"];
  return (
    <Shell nav={false}>
      <header className="mb-5 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold">
          Exame · Classe {n}
          {phase ? ` · Fase ${phase}` : ""}
        </h1>
        <Link to="/">Sair</Link>
      </header>
      {phase && !result ? (
        <AssessmentRound
          key={`${phase}-${run}`}
          activities={activities}
          locale={p.locale}
          exam
          onCorrections={setCorrections}
          onFinish={(r) => {
            markExamPhase(n, phase, r);
            setResult(r);
          }}
        />
      ) : result ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          {roundPassed(result) && <Celebrate title="Aprovado!" stats={[]} />}
          <h2 className="font-display text-3xl font-bold">
            {roundPassed(result) ? "Fase aprovada" : "Tenta esta fase novamente"}
          </h2>
          <p>
            {result.correct}/{result.total} · {Math.round((result.correct / result.total) * 100)}%
          </p>
          {corrections.length > 0 && <div className="text-left"><h3 className="font-bold">Correções</h3><ul className="list-disc pl-5">{corrections.map((item, i) => <li key={i}>{item}</li>)}</ul></div>}
          <Button
            onClick={() => {
              setResult(null);
              setPhase(null);
              setRun((v) => v + 1);
            }}
          >
            Continuar
          </Button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-5">
          {!admin && (!allDone || !checkpointDone(p, n, "final")) ? (
            <p>Conclui todos os temas e aprova o Exercício 2 primeiro.</p>
          ) : (
            <>
              {labels.map((label, i) => {
                const f = (i + 1) as 1 | 2 | 3,
                  done = examPhaseDone(p, n, f),
                  open = admin || f === 1 || examPhaseDone(p, n, f - 1);
                return (
                  <Button
                    key={f}
                    variant={done ? "secondary" : "outline"}
                    className="h-auto justify-between whitespace-normal py-5"
                    disabled={!open}
                    onClick={() => {
                      setActivities(examActivities(n, f, p.locale));
                      setPhase(f);
                    }}
                  >
                    Fase {f} · {label}
                    <span>{done ? "✓" : open ? "85%" : "Bloqueada"}</span>
                  </Button>
                );
              })}
              {n === 1 && (admin || (examDone(p, n) && !(p.defensesPassed ?? []).includes(n))) && (
                <Link
                  to="/defesa/$level"
                  params={{ level: String(n) }}
                  className="text-center font-bold text-primary"
                >
                  Ir à defesa por voz →
                </Link>
              )}
            </>
          )}
        </div>
      )}
    </Shell>
  );
}

function ExamEntry() {
  const { level } = Route.useParams();
  const { avancar } = Route.useSearch();
  const n = Number(level);
  return <ClassExamGate level={n}>{isExamLevel(n) ? <LevelExam level={n} /> : avancar ? <LegacyExam level={level} advance /> : n <= 16 ? <Exam /> : <LegacyExam level={level} />}</ClassExamGate>;
}
