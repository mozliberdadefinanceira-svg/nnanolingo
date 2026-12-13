import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, CalendarCheck, Gamepad2, Play, RotateCcw } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Session, drillSteps, type SessionResult } from "@/components/Session";
import { Button } from "@/components/ui/button";
import { RecoveryExercises } from "@/components/RecoveryExercises";
import { dailyExerciseWords, useProgress } from "@/lib/progress";

export const Route = createFileRoute("/_authenticated/coisas")({
  head: () => ({ meta: [
    { title: "Exercícios diários — NanoLingo" },
    { name: "description", content: "Pratica todos os dias apenas as palavras e expressões que já aprendeste no NanoLingo." },
    { property: "og:title", content: "Exercícios diários — NanoLingo" },
    { property: "og:description", content: "Uma prática curta por voz, feita só com o que já aprendeste." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: DailyExercises,
});

function DailyExercises() {
  const p = useProgress();
  const words = dailyExerciseWords(p);
  const [run, setRun] = useState(0);
  const [practicing, setPracticing] = useState(false);
  const [result, setResult] = useState<SessionResult | null>(null);

  if (practicing && words.length) return (
    <Shell nav={false} fullScreen>
      <div className="mb-2 flex items-center gap-3">
        <button onClick={() => setPracticing(false)} aria-label="Sair dos exercícios"><ArrowLeft /></button>
        <h1 className="font-display text-lg font-bold">Exercícios diários</h1>
      </div>
      <Session
        key={run}
        handsFree
        compact
        initial={drillSteps(words)}
        choiceWords={words}
        allowHelp
        onFinish={(value) => { setResult(value); setPracticing(false); }}
      />
    </Shell>
  );

  return (
    <Shell payments={false}>
      <header className="mb-5 flex items-center gap-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><CalendarCheck /></span>
        <div><h1 className="font-display text-3xl font-bold">Exercícios diários</h1><p className="text-sm text-muted-foreground">Um pouco todos os dias, só com o que já aprendeste.</p></div>
      </header>

      <RecoveryExercises />
      {!words.length ? (
        <section className="rounded-3xl border-2 border-border bg-card p-6 text-center">
          <p className="text-5xl" aria-hidden="true">🌱</p>
          <h2 className="mt-4 font-display text-2xl font-bold">Ainda não há exercícios</h2>
          <p className="mt-2 text-sm text-muted-foreground">Começa uma aula e aprende as primeiras expressões. Depois, elas aparecem aqui para praticares.</p>
          <Button asChild className="mt-5 w-full"><Link to="/">Ir para a minha primeira aula</Link></Button>
        </section>
      ) : result ? (
        <section className="rounded-3xl border-2 border-primary/25 bg-card p-6 text-center">
          <p className="text-5xl" aria-hidden="true">💪</p>
          <h2 className="mt-3 font-display text-2xl font-bold">Prática de hoje concluída!</h2>
          <p className="mt-2 text-muted-foreground">Acertaste {result.correct} de {result.total} respostas. Voltar amanhã já faz diferença.</p>
          <Button className="mt-5 w-full" onClick={() => { setResult(null); setRun((value) => value + 1); setPracticing(true); }}><RotateCcw />Praticar outra vez</Button>
          <Button asChild variant="outline" className="mt-3 w-full"><Link to="/jogos"><Gamepad2 />Ir para os jogos</Link></Button>
          <Button asChild variant="ghost" className="mt-2 w-full"><Link to="/">Voltar ao início</Link></Button>
        </section>
      ) : (
        <section className="rounded-3xl border-2 border-primary/25 bg-card p-5">
          <p className="text-xs font-extrabold uppercase tracking-wide text-primary">Treino de hoje</p>
          <h2 className="mt-2 font-display text-2xl font-bold">{words.length} {words.length === 1 ? "expressão aprendida" : "expressões aprendidas"}</h2>
          <p className="mt-2 text-sm text-muted-foreground">Ouve, diz o significado e responde em inglês. Não entra nenhuma palavra que ainda não tenhas encontrado.</p>
          <Button size="lg" className="mt-5 w-full" onClick={() => { setResult(null); setRun((value) => value + 1); setPracticing(true); }}><Play />Começar exercícios</Button>
        </section>
      )}
    </Shell>
  );
}
