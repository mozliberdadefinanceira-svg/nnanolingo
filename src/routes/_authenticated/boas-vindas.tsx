import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Mentor } from "@/components/Mentor";
import { update, useProgress } from "@/lib/progress";
import { welcomeDestination, WELCOME_STEPS, type WelcomeOption } from "@/lib/welcome";
import { WhatsAppContact } from "@/components/WhatsAppContact";
import { Button } from "@/components/ui/button";
import { InstallInvitation } from "@/components/InstallApp";

export const Route = createFileRoute("/_authenticated/boas-vindas")({
  head: () => ({ meta: [
    { title: "Boas-vindas — NanoLingo" },
    { name: "description", content: "O NanoLingo conhece-te: o teu motivo, a tua meta diária e o teu nível de inglês." },
    { property: "og:title", content: "Boas-vindas — NanoLingo" },
    { property: "og:description", content: "Começa a tua trilha de inglês com o NanoLingo." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Welcome,
});

import { mentorVoiceOn } from "@/lib/mentor";
import { speakSequence, speechLang } from "@/lib/speech";

const STEPS = WELCOME_STEPS;
type Opt = WelcomeOption;

function Welcome() {
  const nav = useNavigate();
  const progress = useProgress();
  const stopReply = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => stopReply.current?.(), []);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [seed, setSeed] = useState(0);
  const s = STEPS[step] ?? STEPS[0];
  if (!s) return null;
  const chosen = s.options.find((o) => o.id === answers[s.key]);
  const intro = step === 0 ? "Olá! Eu sou o NanoLingo. Vou conhecer-te em três passos. " : "";
  const message = chosen ? chosen.reply : intro + s.ask;

  function pick(o: Opt) {
    if (!s) return;
    stopReply.current?.();
    setAnswers({ ...answers, [s.key]: o.id }); setSeed(seed + 1);
    // Start the praise inside the actual tap, not after rendering: mobile autoplay needs this gesture.
    if (mentorVoiceOn(progress)) stopReply.current = speakSequence([{ text: o.reply, lang: speechLang("pt", progress.locale) }]);
  }
  async function next() {
    stopReply.current?.();
    if (step < STEPS.length - 1) { setStep(step + 1); return; }
    setStep(STEPS.length);
  }
  async function finish() {
    const level = answers["level"] ?? "zero";
    update((q) => ({ ...q, profile: { reason: answers["reason"] ?? "", dailyMinutes: Number(answers["dailyMinutes"] ?? 10), level } }));
    // 🥚 starts at Class 1; 🐣/🐥 take the short level test; 🦅 talks with the teacher who places them.
    await nav({ to: welcomeDestination(level), replace: true });
  }

  if (step === STEPS.length) return <div className="mx-auto flex min-h-dvh max-w-md items-center bg-background px-5 py-8"><InstallInvitation onContinue={() => setStep(STEPS.length + 1)} /></div>;

  if (step === STEPS.length + 1) return <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-label="Contacto WhatsApp">
    <div className="max-h-[94vh] w-full max-w-md overflow-y-auto rounded-3xl bg-card shadow-2xl animate-in fade-in slide-in-from-bottom-6">
      <div className="flex items-center gap-3 rounded-t-3xl bg-[#25D366] px-5 py-4 text-white">
        <svg viewBox="0 0 24 24" className="size-10 shrink-0" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>
        <div><p className="font-display text-xl font-extrabold leading-tight">Fica ligado connosco</p><p className="text-sm text-white/90">Apoio VIP direto no teu WhatsApp</p></div>
      </div>
      <div className="px-5 pb-4"><WhatsAppContact onFinish={finish} /><Button variant="ghost" className="w-full text-xs" onClick={() => setStep(STEPS.length - 1)}>Voltar</Button></div>
    </div>
  </div>;

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background px-5 py-6">
      <div className="mb-4 flex gap-2" aria-label={`Passo ${step + 1} de ${STEPS.length}`}>
        {STEPS.map((_, i) => <span key={i} className={`h-2 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`} />)}
      </div>
      <Mentor crop="full" message={message} say={message} autoSay={!chosen} emotion={chosen ? "success" : "ready"} reactionSeed={seed} celebrating={!!chosen && step === STEPS.length - 1} />
      <h1 className="mb-4 mt-4 font-display text-2xl font-bold">{s.ask}</h1>
      <div className="grid grid-cols-2 gap-3">
        {s.options.map((o) => {
          const on = answers[s.key] === o.id;
          return (
            <Button key={o.id} variant="outline" type="button" aria-pressed={on} onClick={() => pick(o)}
              className={`h-auto whitespace-normal flex flex-col items-start gap-1 rounded-3xl border-2 p-4 text-left transition-transform active:scale-95 ${on ? "scale-[1.03] border-primary bg-primary/10 shadow-[var(--shadow-pop)]" : "border-border bg-card"}`}>
              <span className={`text-4xl ${on ? "animate-flame-pop" : ""}`} aria-hidden="true">{o.emoji}</span>
              <span className="font-bold">{o.label}</span>
              <span className="text-xs text-muted-foreground">{o.hint}</span>
            </Button>
          );
        })}
      </div>
      <div className="mt-auto flex gap-3 pt-6">
        {step > 0 && <Button variant="outline" type="button" onClick={() => setStep(step - 1)} className="h-auto px-5 py-4">Voltar</Button>}
        <Button type="button" disabled={!chosen} onClick={() => void next()} className="h-auto flex-1 py-4">
          Continuar
        </Button>
      </div>
    </div>
  );
}
