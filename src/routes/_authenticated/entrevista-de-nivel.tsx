import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { Mic, PhoneOff, Volume2 } from "lucide-react";
import { z } from "zod";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Mentor, Mascot } from "@/components/Mentor";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import { myPlacementInterview, preparePlacementInterview } from "@/lib/placement.functions";
import { placedLevel } from "@/lib/placement";
import { update, useProgress } from "@/lib/progress";
import { saveCurrentProgress } from "@/lib/cloud-sync";

export const Route = createFileRoute("/_authenticated/entrevista-de-nivel")({
  head: () => ({ meta: [
    { title: "Conversa de nível com a professora — NanoLingo" },
    { name: "description", content: "Uma conversa ao vivo de 2 a 4 minutos para encontrar a tua classe ideal." },
    { property: "og:title", content: "Conversa de nível — NanoLingo" },
    { property: "og:description", content: "A professora Ava conversa contigo e indica onde começas." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Interview,
});

const resultSchema = z.object({ complete: z.boolean(), startClass: z.number().int().optional(), waitC1: z.boolean().optional() });

function Interview() {
  const p = useProgress();
  const nav = useNavigate();
  const prepare = useServerFn(preparePlacementInterview);
  const fetchResult = useServerFn(myPlacementInterview);
  const [ticket, setTicket] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ startClass: number; waitC1: boolean } | null>(null);
  const saved = useRef(false);
  function place(startClass: number, waitC1: boolean) {
    setResult({ startClass, waitC1 });
    if (saved.current) return;
    saved.current = true;
    update((q) => ({ ...q, profile: { reason: q.profile?.reason ?? "", dailyMinutes: q.profile?.dailyMinutes ?? 10, level: placedLevel(startClass), placedAt: new Date().toISOString(), placedBy: "interview" } }));
    void saveCurrentProgress();
  }
  function onEvent(event: LiveEvent) {
    if (event.type !== "app.defense.result") return;
    const r = resultSchema.safeParse(event["plan"]);
    if (r.success && r.data.complete && r.data.startClass) place(r.data.startClass, !!r.data.waitC1);
  }
  const call = useLiveVoice({ ...(ticket ? { ticket } : {}), onEvent });
  const active = call.status === "connected" || call.status === "connecting" || call.status === "stopping";

  async function prepareCall() {
    setBusy(true);
    setError("");
    try {
      const saved = await fetchResult();
      if (saved) { place(saved.startClass, saved.waitC1); return; }
      setTicket((await prepare()).ticket);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível preparar a conversa.");
    } finally {
      setBusy(false);
    }
  }
  async function checkSaved() {
    try { const saved = await fetchResult(); if (saved) place(saved.startClass, saved.waitC1); } catch { /* keep the fallback */ }
  }

  if (p.profile?.placedAt && !result) return (
    <Shell><div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
      <Mentor crop="half" />
      <p className="font-bold">A tua conversa de nível já foi feita. Continua na tua classe.</p>
      <Link to="/" className="font-bold text-primary">Ir para a trilha →</Link>
    </div></Shell>
  );

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col bg-background px-5 py-5">
      <audio ref={call.audioRef} autoPlay aria-hidden="true" />
      {result && !active ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Mentor crop="half" celebrating message={`Bem-vindo! Começas na Classe ${result.startClass}.`} />
          <h1 className="font-display text-3xl font-bold">Começas na Classe {result.startClass}</h1>
          {result.waitC1 && <p className="text-muted-foreground">Preferiste aguardar o C1: a equipa vai contactar-te quando estiver pronto. Entretanto, a Classe 16 fica aberta para manteres o teu inglês em forma.</p>}
          <p className="text-muted-foreground">Se achares a classe fácil, podes fazer o exame para avançar.</p>
          <Button size="lg" className="w-full" onClick={() => void nav({ to: "/", replace: true })}>Começar</Button>
        </div>
      ) : active ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          <Mascot crop="full" className="h-60 w-48" listening={call.status === "connected"} />
          <Mic className="size-12 animate-pulse text-primary motion-reduce:animate-none" />
          <p className="text-center text-sm text-muted-foreground">Fala com calma. Podes pensar o tempo que precisares — a professora espera.</p>
          {call.error && <p role="alert" className="text-destructive">{call.error}</p>}
          {call.playbackBlocked && <Button onClick={call.resumePlayback} aria-label="Ativar som"><Volume2 /></Button>}
          <Button variant="ghost" size="icon" onClick={call.stop} aria-label="Terminar conversa" title="Terminar conversa"><PhoneOff /></Button>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
          <Mentor crop="half" />
          <h1 className="font-display text-3xl font-bold">Conversa de nível</h1>
          <p>A professora Ava vai conversar contigo ao vivo, durante 2 a 4 minutos, para descobrir a classe ideal para começares. Não há respostas erradas.</p>
          {call.status === "closed" && !result ? (
            <>
              <p className="text-sm text-muted-foreground">A conversa terminou. A confirmar a tua classe…</p>
              <Button onClick={() => void checkSaved()}>Ver a minha classe</Button>
            </>
          ) : (
            <Button size="lg" disabled={busy} onClick={ticket ? call.start : () => void prepareCall()}>
              {ticket ? "Começar a conversa" : busy ? "A preparar…" : "Preparar conversa"}
            </Button>
          )}
          {(error || call.error) && <p role="alert" className="text-destructive">{error || call.error}</p>}
          <Link to="/teste-de-nivel" className="text-sm font-semibold text-primary">Prefiro fazer o teste escrito</Link>
        </div>
      )}
    </main>
  );
}
