import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Mic, PhoneOff, Volume2 } from "lucide-react";
import { Button } from "./ui/button";
import { Mentor } from "./Mentor";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { getClassVoice, prepareClassVoice, getTeacherReview, submitTeacherReview } from "@/lib/class-voice.functions";
import { localAccountId } from "@/lib/local-account";
import { saveCurrentProgress } from "@/lib/cloud-sync";
import { teacherDurationMs } from "@/lib/class-journey";
import { VOICE_EXAM_TEXTS } from "@/lib/voice-exam-content";
import { Input } from "./ui/input";

export function ClassVoice({ level, mode = "teacher" }: { level: number; mode?: "teacher" | "exam_voice" }) {
  const get = useServerFn(getClassVoice), prepare = useServerFn(prepareClassVoice);
  const [ticket, setTicket] = useState<string>(), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const state = useQuery({ queryKey: ["class-voice", localAccountId(), level, mode], queryFn: () => get({ data: { level, mode } }), refetchInterval: ticket ? 3000 : 15000 });
  function onEvent(event: LiveEvent) { if (event.type === "app.defense.result") void state.refetch(); }
  const readyTicket = ticket ?? (state.data?.latest?.status === "prepared" ? `class:${state.data.latest.id}` : undefined);
  const call = useLiveVoice({ ...(readyTicket ? { ticket: readyTicket } : {}), onEvent });
  const active = ["connecting", "connected", "stopping"].includes(call.status);
  useEffect(() => { if (call.status !== "connected") return; const start = Date.now(); const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000); return () => clearInterval(timer); }, [call.status]);
  useEffect(() => { if (call.status === "closed") { setTicket(undefined); void state.refetch(); } }, [call.status]);
  const teacher = mode === "teacher", data = state.data;
  const voiceError = call.error?.includes("media did not connect") ? "Não foi possível ligar o áudio da conversa. Tenta no teu navegador com o microfone permitido." : call.error;
  const duration = data?.latest?.duration_ms ?? (teacher ? teacherDurationMs(level) : 600000);
  return <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-5 bg-background px-5 py-6">
    <audio ref={call.audioRef} autoPlay aria-hidden="true" />
    <header className="flex items-center justify-between gap-3"><h1 className="font-display text-xl font-bold">{teacher ? "Encontro com o professor" : "Exame de compreensão por voz"} · Classe {level}</h1><Link to="/" onClick={call.stop}>Sair</Link></header>
    {!teacher && (level === 12 || level === 16) && <section className="border-y border-border py-4"><p className="whitespace-pre-wrap leading-7">{VOICE_EXAM_TEXTS[level]}</p></section>}
    <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      <Mentor crop="half" />
      {active ? <><Mic className="size-10 text-primary" /><p role="status">{call.status === "connected" ? "A conversar" : "A ligar…"} · {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")} / {Math.round(duration / 60000)} min</p><Button variant="outline" onClick={() => call.setMuted(!call.muted)}>{call.muted ? "Ligar microfone" : "Silenciar microfone"}</Button><Button variant="destructive" onClick={call.stop}><PhoneOff />Terminar conversa</Button></> : state.isPending ? <p>A consultar o encontro…</p> : data?.closed && !data.admin ? <><p>O professor já encerrou o trabalho nesta classe.</p><Link to="/exame/$level" params={{ level: String(level) }} className="font-bold text-primary">Ir ao exame →</Link></> : data?.passed && !data.admin ? <><h2 className="font-display text-2xl font-bold">{teacher ? "Estás pronto para o exame!" : "Parte por voz aprovada!"}</h2><p>{data.latest?.feedback}</p><Link to={teacher ? "/exame/$level" : "/defesa/$level"} params={{ level: String(level) }} className="font-bold text-primary">{teacher ? "Entrar no exame" : "Ir à defesa"} →</Link></> : <>
        <p>{teacher ? `Uma conversa de ${Math.round(duration / 60000)} minutos sobre o que aprendeste. Aprovação: 70%.` : "Responde com as tuas próprias palavras. Primeiro compreensão do texto, depois aplicação a uma situação nova. Aprovação: 85%."}</p>
        {data?.latest && ["failed", "interrupted"].includes(data.latest.status) && <p>{data.latest.score ?? 0}% · {data.latest.feedback || "Vamos preparar a próxima tentativa com calma."}</p>}
        {data?.reviewRequired && !data.admin ? <TeacherReview level={level} onDone={() => void state.refetch()} /> : data?.attemptsLeft === 0 && !data.admin && !readyTicket ? <p>Já fizeste duas conversas hoje nesta classe. Revê com calma e volta amanhã.</p> : <Button size="lg" disabled={busy || !data} onClick={readyTicket ? call.start : () => { setBusy(true); setError(""); void saveCurrentProgress().then(() => prepare({ data: { level, mode } })).then(r => { setTicket(r.ticket); setElapsed(0); }).catch(e => setError(e instanceof Error ? e.message : "Não foi possível preparar o encontro.")).finally(() => setBusy(false)); }}>{readyTicket ? "Começar conversa" : busy ? "A preparar…" : "Preparar encontro"}</Button>}
        <p className="text-sm text-muted-foreground">{teacher ? "Depois de uma revisão grátis, uma nova conversa dura cerca de 2 minutos. Até duas por dia nesta classe." : "O resultado e as correções aparecem só no final."}</p>
      </>}
      {call.playbackBlocked && <Button onClick={call.resumePlayback}><Volume2 />Ativar som</Button>}
      {(error || voiceError || state.isError) && <p role="alert" className="text-destructive">{error || voiceError || "Liga a internet para consultar o encontro."}</p>}
    </div>
  </main>;
}
function TeacherReview({ level, onDone }: { level: number; onDone: () => void }) {
  const get = useServerFn(getTeacherReview), submit = useServerFn(submitTeacherReview);
  const review = useQuery({ queryKey: ["teacher-review", localAccountId(), level], queryFn: () => get({ data: { level } }) });
  const [answers, setAnswers] = useState<Record<string, string>>({}), [message, setMessage] = useState(""), [busy, setBusy] = useState(false);
  return <section className="w-full space-y-4 border-y border-border py-4 text-left"><h2 className="font-display text-xl font-bold">Revisão grátis</h2>{review.data?.map(w => <label key={w.id} className="block space-y-2"><span className="block font-semibold">{w.prompt}</span><span className="block text-sm text-muted-foreground">Revê: {w.answer}</span><Input aria-label={w.prompt} value={answers[w.id] ?? ""} onChange={e => setAnswers(a => ({ ...a, [w.id]: e.target.value }))} /></label>)}<Button disabled={busy || !review.data?.length} onClick={() => { setBusy(true); void submit({ data: { level, answers: review.data?.map(w => answers[w.id] ?? "") ?? [] } }).then(r => { setMessage(r.passed ? "Revisão concluída!" : `${r.correct}/${r.total}. Revê os pontos e tenta de novo, sem custo.`); if (r.passed) onDone(); }).catch(() => setMessage("Não foi possível confirmar a revisão.")).finally(() => setBusy(false)); }}>Concluir revisão</Button>{message && <p role="status">{message}</p>}</section>;
}