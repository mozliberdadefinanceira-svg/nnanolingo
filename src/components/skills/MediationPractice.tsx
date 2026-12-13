import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Languages, LoaderCircle, Send } from "lucide-react";
import { MicButton } from "@/components/Session";
import { Button } from "@/components/ui/button";
import { correctSkillMediation } from "@/lib/skill-practice.functions";
import { saveSkillWork, skillWorkKey, useSavedSkillWork } from "@/lib/skill-progress";
import type { SkillCorrection } from "@/lib/skills/shared";
import type { MediationActivity } from "@/lib/skills/spec";
import { CorrectionPanel } from "./CorrectionPanel";

export function MediationPractice({ classNumber, activity }: { classNumber: number; activity: MediationActivity }) {
  const key = skillWorkKey(classNumber, "mediation");
  const saved = useSavedSkillWork(key);
  const [text, setText] = useState(() => saved?.text ?? "");
  const [sourceText, setSourceText] = useState(activity.source);
  const [result, setResult] = useState<{ text: string; correction: SkillCorrection } | undefined>(() => saved?.correction ? { text: saved.text, correction: saved.correction } : undefined);
  const correctFn = useServerFn(correctSkillMediation);
  const correction = useMutation({ mutationFn: correctFn });
  const target = activity.targetLanguage === "en" ? "inglês" : "português";

  useEffect(() => {
    const timer = setTimeout(() => saveSkillWork(key, {
      text,
      updatedAt: new Date().toISOString(),
      ...(result?.text === text ? { correction: result.correction } : {}),
    }), 700);
    return () => clearTimeout(timer);
  }, [key, text, result]);

  const submit = (spoken?: string) => {
    const answer = (spoken ?? text).trim();
    if (!answer) return;
    if (spoken) setText(spoken);
    correction.mutate({ data: {
      classNumber,
      task: activity.prompt,
      source: sourceText,
      sourceLanguage: activity.sourceLanguage,
      targetLanguage: activity.targetLanguage,
      text: answer,
    } }, { onSuccess: (value) => setResult({ text: answer, correction: value }) });
  };

  return (
    <div>
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <div className="flex items-center gap-2"><Languages className="h-6 w-6 text-primary" /><h2 className="font-display text-2xl font-bold">{activity.title}</h2></div>
        <p className="mt-2 text-sm text-muted-foreground">{activity.prompt}</p>
        <div className="mt-4 rounded-2xl bg-secondary p-4">
          <p className="text-xs font-extrabold uppercase tracking-wide text-secondary-foreground/70">Texto fonte em {activity.sourceLanguage === "pt" ? "português" : "inglês"}</p>
          {classNumber >= 16 ? (
            <>
              <textarea value={sourceText} onChange={(event) => setSourceText(event.target.value)} className="mt-2 min-h-40 w-full rounded-xl border-2 border-border bg-background p-3 leading-6 outline-hidden focus:border-primary" maxLength={7000} aria-label="Texto fonte para mediação livre" />
              <p className="mt-2 text-xs text-secondary-foreground/70">Mediação livre: podes substituir este texto por uma mensagem, discurso ou conversa que queiras interpretar.</p>
            </>
          ) : <p className="mt-2 whitespace-pre-wrap leading-6">{activity.source}</p>}
        </div>
        <label htmlFor="mediation-answer" className="mt-4 block text-sm font-bold">A tua mediação em {target}</label>
        <textarea
          id="mediation-answer"
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-2 min-h-48 w-full rounded-2xl border-2 border-border bg-background p-4 leading-6 outline-hidden focus:border-primary"
          placeholder={activity.targetLanguage === "en" ? "Explain the ideas in your own English…" : "Explica as ideias em português…"}
          maxLength={9000}
        />
        <p className="mt-2 text-xs text-muted-foreground">Não precisas de traduzir palavra por palavra. Conserva ideias, intenção, condições e números.</p>
        <div className="mt-4 grid items-center gap-3 sm:grid-cols-[auto_1fr]">
          <MicButton lang={activity.targetLanguage === "en" ? "en-US" : "pt-PT"} compact onResult={(alternatives) => submit(alternatives[0])} />
          <Button type="button" className="h-12 w-full" disabled={!text.trim() || !sourceText.trim() || correction.isPending} onClick={() => submit()}>
            {correction.isPending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{correction.isPending ? "A comparar as ideias…" : "Receber correção"}
          </Button>
        </div>
        {correction.isError && <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">A correção não respondeu. O teu texto continua guardado; tenta novamente.</p>}
      </section>
      {result?.text === text && <CorrectionPanel correction={result.correction} improvedLabel={`Versão melhorada em ${target}`} />}
    </div>
  );
}
