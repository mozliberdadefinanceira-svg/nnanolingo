import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LEVELS } from "@/lib/content";
import { startLevelNumber } from "@/lib/plans";
import { useProgress, update } from "@/lib/progress";
import { FREE_TRIAL_MESSAGE, freeTrialActive } from "@/lib/free-trial";
import { activateFreeTrial } from "@/lib/free-trial.functions";
import { useLessonAccess } from "@/lib/lesson-access-query";
import { COUNTRIES, countryOf, limitNationalPhone } from "@/lib/account";
import { whatsappNumber } from "@/lib/student-controls";
export function FreeTrialCheckout({ whatsapp, country }: { whatsapp: string; country: string }) {
  const p = useProgress(), access = useLessonAccess(), client = useQueryClient(), nav = useNavigate();
  const [opened, setOpened] = useState(false);
  const [n, setN] = useState(startLevelNumber(p.profile?.level));
  const [code, setCode] = useState(country), [number, setNumber] = useState("");
  useEffect(() => {
    const c = [...COUNTRIES].sort((a,b) => b.dial.length-a.dial.length).find(c => whatsapp.startsWith(`+${c.dial}`));
    if (c) { setCode(c.code); setNumber(whatsapp.slice(c.dial.length+1)); }
  }, [whatsapp]);
  const c = countryOf(code), phone = whatsappNumber(number, code), activate = useServerFn(activateFreeTrial);
  const trial = access.data?.trial;
  const mutation = useMutation({ mutationFn: () => activate({ data: { classNumber: n, whatsapp: phone ?? "" } }), onSuccess: async () => {
    update(q => ({ ...q, profile: { reason: q.profile?.reason ?? "", dailyMinutes: q.profile?.dailyMinutes ?? 10, level: `c${n}` } }));
    await Promise.all([client.invalidateQueries({ queryKey: ["lesson-access"] }), client.invalidateQueries({ queryKey: ["my-contact"] })]);
    await nav({ to: "/" });
  } });
  if (!opened) return <Button variant="ghost" size="sm" className="mt-4 self-start text-xs text-muted-foreground" onClick={() => setOpened(true)}>Ver opção gratuita · 0 MT / R$ 0</Button>;
  return <section className="mt-4 space-y-4 rounded-2xl border-2 border-border bg-card p-5">
    <h2 className="font-display text-2xl font-bold">Plano Gratuito</h2><p className="text-xl font-bold text-primary">0 MT / R$ 0</p>
    {trial ? <><p role="status">{freeTrialActive(trial, access.now.getTime()) ? `Classe ${trial.class_number}: acesso grátis até ${new Date(trial.expires_at).toLocaleDateString("pt-PT")}.` : trial.revocation_reason || "O teu acesso grátis terminou. Escolhe um plano para continuar."}</p><Button asChild variant="outline"><Link to="/">Voltar a estudar</Link></Button></> : <>
      <p className="text-sm">{FREE_TRIAL_MESSAGE}</p>
      <p className="text-sm font-semibold">5 dias numa única classe. Meta: 2 temas por dia. Se passares 2 dias seguidos sem avançar, perdes o acesso grátis. Conclui um tema e chega à aula do seguinte; falhar só um dia não fecha a classe.</p>
      <label className="block text-sm font-bold">Classe onde vou estudar<select aria-label="Classe do plano gratuito" value={n} onChange={e => setN(Number(e.target.value))} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3">{LEVELS.filter(l => l.n <= 16).map(l => <option key={l.n} value={l.n}>Classe {l.n} · {l.title}</option>)}</select></label>
      <p className="text-xs text-muted-foreground">Podes escolher outra classe se esta for fácil. Os 5 dias começam ao ativar, na classe onde decidires parar. Depois, outra classe exige um plano pago.</p>
      <label className="block text-sm font-bold">País do WhatsApp<select aria-label="País do WhatsApp gratuito" value={code} onChange={e => { setCode(e.target.value); setNumber(""); }} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3">{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name} +{c.dial}</option>)}</select></label>
      <label className="block text-sm font-bold">Confirma o teu WhatsApp<div className="mt-1 flex items-center gap-2"><span>+{c.dial}</span><Input aria-label="WhatsApp para acesso gratuito" type="tel" inputMode="tel" value={number} onChange={e => setNumber(limitNationalPhone(e.target.value,c))} /></div></label>
      <Button className="w-full" disabled={!phone || mutation.isPending || access.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? "A ativar…" : "Confirmar WhatsApp e ativar 5 dias grátis"}</Button>
      {mutation.error && <p role="alert" className="text-sm text-destructive">{mutation.error.message}</p>}
    </>}
  </section>;
}
