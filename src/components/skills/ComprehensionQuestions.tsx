import { useState } from "react";
import { BookCheck, Eye, EyeOff } from "lucide-react";
import type { ComprehensionQuestion } from "@/lib/skills/spec";
import { Button } from "@/components/ui/button";

export function ComprehensionQuestions({ questions }: { questions: ComprehensionQuestion[] }) {
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));
  const [revealed, setRevealed] = useState<number[]>([]);
  return (
    <section className="mt-5 rounded-3xl border-2 border-primary/20 bg-card p-4">
      <h3 className="flex items-center gap-2 font-display text-xl font-bold"><BookCheck className="h-5 w-5 text-primary" />Compreensão</h3>
      <p className="mt-1 text-sm text-muted-foreground">Responde com as tuas palavras. Depois compara com uma resposta possível.</p>
      <div className="mt-4 space-y-4">
        {questions.map((question, index) => {
          const open = revealed.includes(index);
          return (
            <div key={question.prompt} className="rounded-2xl bg-secondary/60 p-3">
              <label htmlFor={`comprehension-${index}`} className="text-sm font-bold">{index + 1}. {question.prompt}</label>
              <textarea
                id={`comprehension-${index}`}
                value={answers[index] ?? ""}
                onChange={(event) => setAnswers((current) => current.map((answer, i) => i === index ? event.target.value : answer))}
                className="mt-2 min-h-20 w-full rounded-xl border-2 border-border bg-background p-3 text-sm outline-hidden focus:border-primary"
                placeholder="Escreve a tua resposta…"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mt-1"
                onClick={() => setRevealed((current) => open ? current.filter((item) => item !== index) : [...current, index])}
              >
                {open ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {open ? "Esconder resposta" : "Comparar resposta"}
              </Button>
              {open && <p className="rounded-xl bg-background p-3 text-sm"><strong>Resposta possível:</strong> {question.answer}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
