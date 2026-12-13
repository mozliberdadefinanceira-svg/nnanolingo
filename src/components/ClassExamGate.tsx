import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Shell } from "./Shell";
import { Button } from "./ui/button";
import { getClassVoice, enterClassExam } from "@/lib/class-voice.functions";
import { checkpointDone, useProgress } from "@/lib/progress";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { localAccountId } from "@/lib/local-account";
import { saveCurrentProgress } from "@/lib/cloud-sync";

export function ClassExamGate({ level, children }: { level: number; children: ReactNode }) {
  const progress = useProgress(), admin = useLessonAccess().data?.isAdmin === true;
  const get = useServerFn(getClassVoice), enter = useServerFn(enterClassExam);
  const [entered, setEntered] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState("");
  const state = useQuery({ queryKey: ["class-voice", localAccountId(), level, "teacher"], queryFn: () => get({ data: { level, mode: "teacher" } }), enabled: level <= 16 && !admin });
  if (level > 16 || admin || entered || state.data?.closed) return children;
  const exercises = checkpointDone(progress, level, "meio") && checkpointDone(progress, level, "final");
  return <Shell guide={false}><div className="flex flex-1 flex-col justify-center gap-5 text-center">
    <h1 className="font-display text-2xl font-bold">Antes do exame · Classe {level}</h1>
    {state.isPending ? <p role="status">A confirmar o teu encontro…</p> : !exercises ? <><p>Aprova os Exercícios 1 e 2 com pelo menos 85%.</p><Link to="/avaliacao/$level/$part" params={{ level: String(level), part: checkpointDone(progress, level, "meio") ? "final" : "meio" }} className="font-bold text-primary">Ir ao exercício →</Link></> : !state.data?.passed ? <><p>O professor prepara-te para o exame. Precisas de pelo menos 70% no encontro.</p><Link to="/professor/$level" params={{ level: String(level) }} className="font-bold text-primary">Encontrar o professor →</Link></> : <><p>Estás pronto. Ao entrar, o encontro com o professor fica encerrado nesta classe.</p><Button disabled={busy} onClick={() => { setBusy(true); setError(""); void saveCurrentProgress().then(() => enter({ data: { level } })).then(() => setEntered(true)).catch(e => setError(e instanceof Error ? e.message : "Não foi possível entrar.")).finally(() => setBusy(false)); }}>Entrar no exame</Button></>}
    {(error || state.isError) && <p role="alert" className="text-destructive">{error || "Liga a internet para confirmar os requisitos do exame."}</p>}
    <Link to="/">Voltar à trilha</Link>
  </div></Shell>;
}