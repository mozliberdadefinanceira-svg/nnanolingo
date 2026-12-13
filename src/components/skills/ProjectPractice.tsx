import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Clock3, LoaderCircle, Pause, Play, RotateCcw, Send } from "lucide-react";
import { correctSkillWriting } from "@/lib/skill-practice.functions";
import { countEnglishWords, saveSkillWork, skillWorkKey, useSavedSkillWork } from "@/lib/skill-progress";
import type { SkillCorrection } from "@/lib/skills/shared";
import { Button } from "@/components/ui/button";
import { CorrectionPanel } from "./CorrectionPanel";

const initialForm = { topic: "", sources: "", presentation: "" };

export function ProjectPractice() {
  const key = skillWorkKey(24, "project");
  const saved = useSavedSkillWork(key);
  const [form, setForm] = useState(() => ({
    topic: saved?.form?.["topic"] ?? initialForm.topic,
    sources: saved?.form?.["sources"] ?? initialForm.sources,
    presentation: saved?.form?.["presentation"] ?? initialForm.presentation,
  }));
  const [report, setReport] = useState(() => saved?.text ?? "");
  const [result, setResult] = useState<{ text: string; correction: SkillCorrection } | undefined>(() => saved?.correction ? { text: saved.text, correction: saved.correction } : undefined);
  const [seconds, setSeconds] = useState(600);
  const [running, setRunning] = useState(false);
  const correctFn = useServerFn(correctSkillWriting);
  const correction = useMutation({ mutationFn: correctFn });
  const words = countEnglishWords(report);

  useEffect(() => {
    const timer = setTimeout(() => saveSkillWork(key, {
      text: report,
      form,
      updatedAt: new Date().toISOString(),
      ...(result?.text === report ? { correction: result.correction } : {}),
    }), 700);
    return () => clearTimeout(timer);
  }, [key, report, form, result]);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setSeconds((current) => {
      if (current <= 1) { setRunning(false); return 0; }
      return current - 1;
    }), 1000);
    return () => clearInterval(timer);
  }, [running]);

  const submit = () => correction.mutate({ data: {
    classNumber: 24,
    task: `Projeto final: tema “${form.topic}”. Relatório de 800 a 1.000 palavras baseado nas fontes declaradas pelo aluno. Corrige apenas o texto apresentado; não confirmes se as fontes foram consultadas e não inventes citações.`,
    text: report,
    minWords: 800,
    maxWords: 1000,
  } }, { onSuccess: (value) => setResult({ text: report, correction: value }) });

  return (
    <div className="space-y-4">
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h2 className="font-display text-2xl font-bold">Projeto final do aluno</h2>
        <p className="mt-2 text-sm text-muted-foreground">Escolhe um tema, pesquisa fontes em inglês, escreve 800–1.000 palavras, apresenta durante 10 minutos e responde a perguntas. Este espaço guarda e corrige o trabalho; não é exame nem emite certificado.</p>
        <div className="mt-4 space-y-3">
          <label className="block text-sm font-bold">Tema<input value={form.topic} onChange={(event) => setForm((current) => ({ ...current, topic: event.target.value }))} className="mt-1 w-full rounded-xl border-2 border-border bg-background p-3 outline-hidden focus:border-primary" placeholder="The impact of…" /></label>
          <label className="block text-sm font-bold">Fontes em inglês e notas de pesquisa<textarea value={form.sources} onChange={(event) => setForm((current) => ({ ...current, sources: event.target.value }))} className="mt-1 min-h-32 w-full rounded-xl border-2 border-border bg-background p-3 outline-hidden focus:border-primary" placeholder="Título, autor, data, ligação e ideia principal…" /></label>
        </div>
      </section>

      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h3 className="font-display text-xl font-bold">1. Relatório · 800–1.000 palavras</h3>
        <textarea value={report} onChange={(event) => setReport(event.target.value)} className="mt-3 min-h-96 w-full rounded-2xl border-2 border-border bg-background p-4 leading-6 outline-hidden focus:border-primary" placeholder="Write your project report…" maxLength={14000} />
        <p className="mt-2 text-sm text-muted-foreground">{words} palavras · rascunho guardado automaticamente</p>
        {!form.topic.trim() && <p className="mt-2 text-sm text-muted-foreground">Indica primeiro o tema do projeto.</p>}
        <Button type="button" className="mt-4 w-full py-6" disabled={!form.topic.trim() || words < 800 || correction.isPending} onClick={submit}>
          {correction.isPending ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}{correction.isPending ? "A corrigir o relatório…" : "Corrigir relatório"}
        </Button>
        {words < 800 && <p className="mt-2 text-xs text-muted-foreground">A correção abre quando o relatório tiver pelo menos 800 palavras.</p>}
        {correction.isError && <p role="alert" className="mt-3 rounded-2xl bg-destructive/10 p-3 text-sm text-destructive">A correção não respondeu. O relatório continua guardado; tenta novamente.</p>}
        {result?.text === report && <CorrectionPanel correction={result.correction} improvedLabel="Versão melhorada do relatório" />}
      </section>

      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <h3 className="font-display text-xl font-bold">2. Apresentação · 10 minutos</h3>
        <textarea value={form.presentation} onChange={(event) => setForm((current) => ({ ...current, presentation: event.target.value }))} className="mt-3 min-h-32 w-full rounded-2xl border-2 border-border bg-background p-3 outline-hidden focus:border-primary" placeholder="Notas da apresentação e possíveis perguntas…" />
        <div className="mt-4 rounded-3xl bg-secondary p-5 text-center">
          <Clock3 className="mx-auto h-6 w-6 text-primary" />
          <p className="mt-2 font-display text-5xl font-bold tabular-nums text-primary" role="timer">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</p>
          <div className="mt-4 flex justify-center gap-2">
            <Button type="button" onClick={() => setRunning((current) => !current)} disabled={seconds === 0}>{running ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}{running ? "Pausar" : "Começar"}</Button>
            <Button type="button" variant="secondary" onClick={() => { setRunning(false); setSeconds(600); }}><RotateCcw className="h-5 w-5" />Repor</Button>
          </div>
        </div>
        <Link to="/habilidades/$class" params={{ class: "24" }} search={{ atividade: "conversation" }} className="mt-4 flex min-h-12 items-center justify-center rounded-2xl bg-primary px-4 font-bold text-primary-foreground">Praticar respostas a perguntas</Link>
      </section>
    </div>
  );
}
