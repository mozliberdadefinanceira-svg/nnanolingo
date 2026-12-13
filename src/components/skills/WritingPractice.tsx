import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle, Save, Send } from "lucide-react";
import { correctSkillWriting } from "@/lib/skill-practice.functions";
import { countEnglishWords, saveSkillWork, skillWorkKey, useSavedSkillWork } from "@/lib/skill-progress";
import type { SkillCorrection } from "@/lib/skills/shared";
import type { WritingActivity } from "@/lib/skills/spec";
import { Button } from "@/components/ui/button";
import { CorrectionPanel } from "./CorrectionPanel";

const FORM_FIELDS = [
  { id: "firstName", label: "First name", hint: "Primeiro nome", placeholder: "Maria" },
  { id: "lastName", label: "Last name", hint: "Apelido", placeholder: "Santos" },
  { id: "birthDate", label: "Date of birth", hint: "MM/DD/YYYY", placeholder: "04/25/1998" },
  { id: "address", label: "Address", hint: "Morada americana", placeholder: "1250 Pine Street, Chicago, IL" },
  { id: "zipCode", label: "ZIP code", hint: "Código postal americano: 5 dígitos", placeholder: "60614" },
] as const;

export function WritingPractice({ classNumber, activity }: { classNumber: number; activity: WritingActivity }) {
  const key = skillWorkKey(classNumber, "writing", activity.id);
  const saved = useSavedSkillWork(key);
  const [text, setText] = useState(() => saved?.text ?? "");
  const [form, setForm] = useState<Record<string, string>>(() => saved?.form ?? {});
  const [result, setResult] = useState<{ text: string; correction: SkillCorrection } | undefined>(() => saved?.correction ? { text: saved.text, correction: saved.correction } : undefined);
  const [savedNotice, setSavedNotice] = useState(false);
  const correctFn = useServerFn(correctSkillWriting);
  const correction = useMutation({ mutationFn: correctFn });
  const words = countEnglishWords(text);

  useEffect(() => {
    const timer = setTimeout(() => {
      saveSkillWork(key, {
        text,
        updatedAt: new Date().toISOString(),
        form,
        ...(result?.text === text ? { correction: result.correction } : {}),
      });
      setSavedNotice(true);
    }, 700);
    return () => clearTimeout(timer);
  }, [key, text, form, result]);

  const validForm = !activity.americanForm || (
    FORM_FIELDS.every((field) => (form[field.id] ?? "").trim()) &&
    /^(0[1-9]|1[0-2])\/(0[1-9]|[12]\d|3[01])\/\d{4}$/.test(form["birthDate"] ?? "") &&
    /^\d{5}$/.test(form["zipCode"] ?? "")
  );
  const enough = words >= (activity.minWords ?? 1);

  const submit = () => {
    if (!enough || !validForm) return;
    correction.mutate({ data: {
      classNumber,
      task: activity.prompt,
      text,
      ...(activity.minWords !== undefined ? { minWords: activity.minWords } : {}),
      ...(activity.maxWords !== undefined ? { maxWords: activity.maxWords } : {}),
    } }, {
      onSuccess: (value) => setResult({ text, correction: value }),
    });
  };

  return (
    <div>
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h2 className="font-display text-2xl font-bold">{activity.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{activity.prompt}</p>
        {activity.source && <details className="mt-3 rounded-2xl bg-secondary/60 p-3"><summary className="cursor-pointer text-sm font-bold">Fonte e apoio</summary><p className="mt-2 whitespace-pre-wrap text-sm leading-6">{activity.source}</p></details>}
        {activity.americanForm && (
          <fieldset className="mt-4 rounded-2xl bg-secondary/60 p-3">
            <legend className="px-1 text-sm font-bold">Formulário americano</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {FORM_FIELDS.map((field) => (
                <label key={field.id} className={field.id === "address" ? "sm:col-span-2" : ""}>
                  <span className="text-sm font-bold">{field.label}</span>
                  <span className="ml-2 text-xs font-normal text-muted-foreground">{field.hint}</span>
                  <input
                    value={form[field.id] ?? ""}
                    onChange={(event) => setForm((current) => ({ ...current, [field.id]: event.target.value }))}
                    placeholder={field.placeholder}
                    inputMode={field.id === "birthDate" || field.id === "zipCode" ? "numeric" : "text"}
                    className="mt-1 w-full rounded-xl border-2 border-border bg-background px-3 py-2 outline-hidden focus:border-primary"
                  />
                </label>
              ))}
            </div>
            {!validForm && <p className="mt-2 text-xs text-muted-foreground">Preenche todos os campos; a data usa MM/DD/YYYY e o ZIP code tem cinco dígitos.</p>}
          </fieldset>
        )}
        <label htmlFor={`writing-${activity.id}`} className="mt-4 block text-sm font-bold">O teu texto em inglês</label>
        <textarea
          id={`writing-${activity.id}`}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="mt-2 min-h-72 w-full rounded-2xl border-2 border-border bg-background p-4 leading-6 outline-hidden focus:border-primary"
          placeholder="Write in your own words…"
          maxLength={14000}
        />
        <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{words} {words === 1 ? "palavra" : "palavras"}{activity.minWords ? ` · objetivo ${activity.minWords}${activity.maxWords && activity.maxWords !== activity.minWords ? `–${activity.maxWords}` : ""}` : ""}</span>
          <span className="flex items-center gap-1"><Save className="h-3 w-3" />{savedNotice ? "Rascunho guardado" : "A guardar…"}</span>
        </div>
        {!enough && <p role="status" className="mt-2 text-sm text-muted-foreground">Escreve pelo menos {activity.minWords ?? 1} palavras antes de pedir a correção.</p>}
        {correction.isError && <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">A correção não respondeu. O teu texto continua guardado; tenta novamente.</p>}
        <Button type="button" className="mt-4 w-full py-6" disabled={!enough || !validForm || correction.isPending} onClick={submit}>
          {correction.isPending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          {correction.isPending ? "A corrigir o teu texto…" : "Receber correção"}
        </Button>
      </section>
      {result?.text === text && <CorrectionPanel correction={result.correction} />}
    </div>
  );
}
