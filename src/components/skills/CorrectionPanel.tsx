import { CheckCircle2, Sparkles } from "lucide-react";
import type { SkillCorrection } from "@/lib/skills/shared";

export function CorrectionPanel({ correction, improvedLabel = "Versão melhorada" }: { correction: SkillCorrection; improvedLabel?: string }) {
  return (
    <section className="mt-4 space-y-3 rounded-3xl border-2 border-success/35 bg-success/5 p-4" aria-live="polite">
      <h3 className="flex items-center gap-2 font-display text-xl font-bold text-success"><Sparkles className="h-5 w-5" />Correção do NanoLingo</h3>
      {correction.strengths.length > 0 && (
        <div>
          <p className="text-sm font-bold">O que já está a funcionar</p>
          <ul className="mt-1 space-y-1">
            {correction.strengths.map((strength) => <li key={strength} className="flex gap-2 text-sm"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{strength}</li>)}
          </ul>
        </div>
      )}
      <div className="rounded-2xl bg-card p-3">
        <p className="text-sm font-bold">O que melhorar</p>
        <p className="mt-1 whitespace-pre-wrap text-sm">{correction.feedback}</p>
      </div>
      <details className="rounded-2xl bg-card p-3" open>
        <summary className="cursor-pointer text-sm font-bold">{improvedLabel}</summary>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{correction.improved}</p>
      </details>
    </section>
  );
}
