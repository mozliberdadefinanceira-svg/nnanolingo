import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Mentor } from "@/components/Mentor";
import { Button } from "@/components/ui/button";
import { ptOf } from "@/lib/content";
import { speak } from "@/lib/speech";
import { update, useProgress } from "@/lib/progress";
import { placedLevel, placementQuestion, placementStep, type PlacementAnswer } from "@/lib/placement";

export const Route = createFileRoute("/_authenticated/teste-de-nivel")({
  head: () => ({ meta: [
    { title: "Teste de nível — NanoLingo" },
    { name: "description", content: "Um teste curto e adaptativo para descobrir a classe ideal para começares." },
    { property: "og:title", content: "Teste de nível — NanoLingo" },
    { property: "og:description", content: "5 a 10 minutos para encontrar o teu ponto de partida no NanoLingo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: PlacementTest,
});

function PlacementTest() {
  const p = useProgress();
  const nav = useNavigate();
  const start = p.profile?.level === "basico" ? 4 : 2;
  const [answers, setAnswers] = useState<PlacementAnswer[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const [began, setBegan] = useState(false);
  const step = placementStep({ start, answers });
  const question = useMemo(
    () => (step.done ? null : placementQuestion(step.level, asked, (w) => ptOf(w, p.locale))),
    // A new question only after each answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [answers.length, step.done],
  );

  if (p.profile?.placedAt) return (
    <Shell><div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <Mentor crop="half" />
      <p className="font-bold">O teu teste de nível já foi feito. Continua a estudar na tua classe.</p>
      <Link to="/" className="font-bold text-primary">Ir para a trilha →</Link>
    </div></Shell>
  );

  async function begin(n: number) {
    update((q) => ({ ...q, profile: { reason: q.profile?.reason ?? "", dailyMinutes: q.profile?.dailyMinutes ?? 10, level: placedLevel(n), placedAt: new Date().toISOString(), placedBy: "test" } }));
    await nav({ to: "/", replace: true });
  }

  if (step.done) return (
    <Shell nav={false}><div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      <Mentor crop="half" celebrating message={`Muito bem! Vais começar na Classe ${step.result}.`} say={`Muito bem! Vais começar na Classe ${step.result}.`} />
      <h1 className="font-display text-3xl font-bold">Começas na Classe {step.result}</h1>
      <p className="text-muted-foreground">É aqui que o teu inglês vai crescer mais. Se achares a classe fácil, há sempre um exame para avançar.</p>
      <Button size="lg" className="w-full" onClick={() => void begin(step.result)}>Começar na Classe {step.result}</Button>
    </div></Shell>
  );

  if (!began) return (
    <Shell nav={false}><div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      <Mentor crop="half" message="Vamos descobrir onde começas. As perguntas ficam mais difíceis à medida que acertas." say="Vamos descobrir onde começas. As perguntas ficam mais difíceis à medida que acertas." />
      <h1 className="font-display text-3xl font-bold">Teste de nível</h1>
      <p className="text-muted-foreground">5 a 10 minutos, uma só vez. Escolhe o significado certo; se não souberes, escolhe "Não sei".</p>
      <Button size="lg" className="w-full" onClick={() => setBegan(true)}>Começar o teste</Button>
    </div></Shell>
  );

  if (!question) return <Shell><p>Não foi possível preparar o teste.</p><Button onClick={() => void begin(1)}>Começar na Classe 1</Button></Shell>;
  function choose(option: string | null) {
    if (!question) return;
    setAsked((a) => [...a, question.word.id]);
    setAnswers((a) => [...a, { level: question.level, ok: option === question.answer }]);
  }
  return (
    <Shell nav={false}>
      <p className="text-sm font-bold text-primary">Pergunta {answers.length + 1}</p>
      <div className="my-6 text-center">
        {question.mode === "listen" ? (
          <Button size="lg" variant="outline" className="h-auto py-6" onClick={() => speak(question.word.en)} aria-label="Ouvir a frase">
            <Volume2 className="size-8!" /> Ouvir
          </Button>
        ) : (
          <p className="font-display text-3xl font-bold">{question.word.en}</p>
        )}
        <p className="mt-3 text-sm text-muted-foreground">O que significa?</p>
      </div>
      <div className="grid gap-3">
        {question.options.map((o) => (
          <Button key={o} variant="outline" className="h-auto whitespace-normal py-4 text-left" onClick={() => choose(o)}>{o}</Button>
        ))}
        <Button variant="ghost" onClick={() => choose(null)}>Não sei</Button>
      </div>
    </Shell>
  );
}
