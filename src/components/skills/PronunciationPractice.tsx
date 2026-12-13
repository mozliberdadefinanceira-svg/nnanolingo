import { useState } from "react";
import { Ear, Volume2 } from "lucide-react";
import { MicButton } from "@/components/Session";
import { Button } from "@/components/ui/button";
import { matchKind, speak } from "@/lib/speech";
import type { PronunciationActivity } from "@/lib/skills/spec";

export function PronunciationPractice({ activity }: { activity: PronunciationActivity }) {
  const [feedback, setFeedback] = useState<Record<number, "exact" | "close" | "wrong">>({});
  return (
    <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
      <div className="flex items-center gap-2"><Ear className="h-6 w-6 text-primary" /><h2 className="font-display text-2xl font-bold">{activity.title}</h2></div>
      <p className="mt-2 text-sm text-muted-foreground">{activity.instructions}</p>
      <div className="mt-4 space-y-4">
        {activity.examples.map((example, index) => (
          <article key={example.en} className="rounded-3xl bg-secondary/60 p-4 text-center">
            <h3 className="font-display text-2xl font-extrabold text-primary">{example.en}</h3>
            <p className="mt-1 text-sm font-bold" aria-label="Como se lê">🗣️ {example.guide}</p>
            <p className="mt-2 text-sm text-muted-foreground">{example.note}</p>
            <Button type="button" variant="secondary" className="mt-3" onClick={() => speak(example.en, { lang: "en-US" })}><Volume2 className="h-4 w-4" />Ouvir modelo americano</Button>
            <div className="mt-3 flex justify-center">
              <MicButton lang="en-US" compact onResult={(heard) => setFeedback((current) => ({ ...current, [index]: matchKind(heard, [example.en]) }))} />
            </div>
            {feedback[index] && <p role="status" className={`mt-3 rounded-2xl p-3 text-sm font-bold ${feedback[index] === "wrong" ? "bg-accent/15 text-accent-foreground" : "bg-success/10 text-success"}`}>
              {feedback[index] === "wrong" ? "Ouve outra vez e tenta com calma. Não é uma nota." : feedback[index] === "close" ? "Consegui reconhecer a tua tentativa. Ouve o modelo e experimenta mais uma vez." : "Consegui reconhecer bem a expressão."}
            </p>}
          </article>
        ))}
      </div>
    </section>
  );
}
