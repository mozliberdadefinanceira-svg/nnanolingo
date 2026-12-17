import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CreditCard, MessageCircle, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { LEVELS } from "@/lib/content";
import type { Student } from "@/lib/admin";
import { asPlan, PAID_PLANS, PLAN_LABEL, planBenefitText, type PaidPlan } from "@/lib/plans";
import { manualSplit, MESSAGE_TEMPLATES, studentWhatsAppLink } from "@/lib/student-controls";
import { cancelFreeTrial } from "@/lib/free-trial.functions";
import { grantStudentAccess, recordManualPayment } from "@/lib/student-controls.functions";

const topics = LEVELS.flatMap(l => l.topics);
const selectClass = "mt-1 h-11 w-full rounded-md border border-input bg-background px-3 text-sm";
export function AdminStudentControls({ student: s }: { student: Student }) {
  const [open, setOpen] = useState(false), [tab, setTab] = useState<"contact" | "payment" | "access">("contact");
  const [message, setMessage] = useState<string>(MESSAGE_TEMPLATES.welcome.text.replace("{nome}", s.name));
  const [plan, setPlan] = useState<PaidPlan>("basic"), [amount, setAmount] = useState("");
  const [commission, setCommission] = useState(true), [key, setKey] = useState("");
  const [until, setUntil] = useState(s.temporaryExpiresAt ? new Date(Date.parse(s.temporaryExpiresAt) - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,16) : "");
  const [from, setFrom] = useState(s.freeFrom?.toString() ?? ""), [to, setTo] = useState(s.freeTo?.toString() ?? "");
  const [trialReason,setTrialReason] = useState("");
  const [notice, setNotice] = useState("");
  const client = useQueryClient(), pay = useServerFn(recordManualPayment), grant = useServerFn(grantStudentAccess), cancel = useServerFn(cancelFreeTrial);
  const refresh = async () => { await Promise.all([["admin-students"], ["admin-finance"], ["my-plan"], ["lesson-access"], ["checkout"]].map(queryKey => client.invalidateQueries({ queryKey }))); };
  const payment = useMutation({ mutationFn: () => pay({ data: { userId: s.id, plan, amount: Number(amount), commission, key } }), onSuccess: async () => { setNotice("Pagamento confirmado e plano ativado. A comissão segue a opção escolhida."); setAmount(""); setKey(crypto.randomUUID()); await refresh(); } });
  const access = useMutation({ mutationFn: () => grant({ data: { userId: s.id, until: until ? new Date(until).toISOString() : null, from: from === "" ? null : Number(from), to: to === "" ? null : Number(to) } }), onSuccess: async () => { setNotice("Liberação guardada. O plano pago não foi alterado."); await refresh(); } });
  const cancellation = useMutation({mutationFn:()=>cancel({data:{userId:s.id,reason:trialReason}}),onSuccess:async()=>{setNotice("Acesso grátis cancelado e motivo enviado ao aluno.");setTrialReason("");await refresh();}});
  const split = manualSplit(Number(amount) || 0, commission), link = s.whatsapp ? studentWhatsAppLink(s.whatsapp, message) : null;
  const busy = payment.isPending || access.isPending || cancellation.isPending;
  const chooseDays = (days: number) => { const d = new Date(Date.now()+days*86400000); setUntil(new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)); };
  return <>
    <Button size="sm" variant="outline" onClick={() => { setKey(crypto.randomUUID()); setNotice(""); setOpen(true); }}><SlidersHorizontal className="size-4" />Gerir aluno</Button>
    <Dialog open={open} onOpenChange={v => { if (!busy) setOpen(v); }}><DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-lg">
      <DialogHeader><DialogTitle>{s.name || "Aluno"}</DialogTitle><DialogDescription>Classe {s.progress.profile?.level === "conversa" ? 4 : s.progress.profile?.level === "basico" ? 2 : 1} inicial · {s.contact}</DialogDescription></DialogHeader>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gestão do aluno">{([{ id: "contact", label: "WhatsApp", icon: MessageCircle }, { id: "payment", label: "Pagamento", icon: CreditCard }, { id: "access", label: "Acesso", icon: SlidersHorizontal }] as const).map(t => <Button role="tab" aria-selected={tab===t.id} key={t.id} size="sm" variant={tab===t.id ? "default" : "outline"} onClick={() => { setTab(t.id); setNotice(""); }}><t.icon className="size-4" />{t.label}</Button>)}</div>
      {tab === "contact" && <div className="space-y-4">
        <p className="font-semibold">{s.whatsapp ?? "WhatsApp ainda não cadastrado"}</p>
        <label className="block text-sm font-bold">Modelo de mensagem<select className={selectClass} aria-label="Modelo de mensagem" onChange={e => { const t = MESSAGE_TEMPLATES[e.target.value as keyof typeof MESSAGE_TEMPLATES]; if (t) setMessage(t.text.replace("{nome}", s.name)); }}>{Object.entries(MESSAGE_TEMPLATES).map(([id,t]) => <option key={id} value={id}>{t.label}</option>)}</select></label>
        <label className="block text-sm font-bold">Mensagem<Textarea aria-label="Mensagem WhatsApp" value={message} onChange={e => setMessage(e.target.value)} className="mt-1 min-h-36" /></label>
        <Button asChild disabled={!link || !message.trim()} className="w-full"><a href={link && message.trim() ? link : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!link}><MessageCircle />Abrir conversa no WhatsApp</a></Button>
        <p className="text-xs text-muted-foreground">Revê a mensagem e confirma o envio no WhatsApp. Contacta o aluno apenas para apoio e acompanhamento.</p>
      </div>}
      {tab === "payment" && <form className="space-y-4" onSubmit={e => { e.preventDefault(); payment.mutate(); }}>
        <label className="block text-sm font-bold">Plano<select aria-label="Plano do pagamento manual" className={selectClass} value={plan} onChange={e => { const chosen = asPlan(e.target.value); setPlan(chosen === "free" ? "basic" : chosen); }}>{PAID_PLANS.map(id => <option key={id} value={id}>{PLAN_LABEL[id]}</option>)}</select></label>
        <label className="block text-sm font-bold">Valor recebido ({s.country === "BR" ? "R$" : "MT"})<Input aria-label="Valor recebido" className="mt-1" type="number" min="0.01" max="99999999" step="0.01" required value={amount} onChange={e => setAmount(e.target.value)} /></label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={commission} onChange={e => setCommission(e.target.checked)} className="mt-1" />Comissão de 50% para quem indicou</label>
        <p className="text-sm text-muted-foreground">{commission ? `Com indicação: ${split.partner.toFixed(2)} para o indicador e ${split.platform.toFixed(2)} para a plataforma. Sem indicador, 100% para a plataforma.` : "Sem comissão: 100% do valor para a plataforma."}</p>
        <p className="text-sm">O plano será ativado por {planBenefitText(plan)}, com todas as classes. Regista apenas valores já recebidos.</p>
        <Button type="submit" disabled={busy || Number(amount)<=0 || !amount} className="w-full">{payment.isPending ? "A confirmar…" : "Confirmar pagamento manual"}</Button>
      </form>}
      {tab === "access" && <form className="space-y-4" onSubmit={e => { e.preventDefault(); access.mutate(); }}>
        <h3 className="font-bold">Acesso geral temporário</h3><div className="flex gap-2"><Button type="button" variant="outline" size="sm" onClick={() => chooseDays(7)}>7 dias</Button><Button type="button" variant="outline" size="sm" onClick={() => chooseDays(30)}>30 dias</Button><Button type="button" variant="ghost" size="sm" onClick={() => setUntil("")}>Remover</Button></div>
        <label className="block text-sm font-bold">Liberado até<Input aria-label="Liberado até" type="datetime-local" className="mt-1" value={until} onChange={e => setUntil(e.target.value)} /></label>
        <h3 className="border-t border-border pt-3 font-bold">Faixa de aulas gratuitas</h3>
        <div className="grid grid-cols-2 gap-3">{([{ label: "Da aula", value: from, change: setFrom }, { label: "Até à aula", value: to, change: setTo }]).map(f => <label key={f.label} className="text-sm font-bold">{f.label}<select aria-label={f.label} className={selectClass} value={f.value} onChange={e => f.change(e.target.value)}><option value="">Sem faixa</option>{topics.map((t,i) => <option key={t.id} value={i}>{t.id} · {t.title}</option>)}</select></label>)}</div>
        <p className="text-xs text-muted-foreground">A faixa inclui as duas aulas escolhidas. Fora dela, continuam as regras do plano e da trilha. Remover estas liberações não cancela um plano pago.</p>
        <Button type="submit" disabled={busy || (from==="") !== (to==="") || (from!=="" && Number(from)>Number(to)) || (!!until && Date.parse(until)<=Date.now())} className="w-full">{access.isPending ? "A guardar…" : "Guardar liberação"}</Button>
      </form>}
      {tab === "access" && <div className="space-y-3 border-t border-border pt-3"><h3 className="font-bold">Cancelar plano gratuito</h3><p className="text-xs text-muted-foreground">Se o WhatsApp não for válido, explica o motivo ao aluno.</p><Textarea aria-label="Motivo do cancelamento gratuito" value={trialReason} onChange={e=>setTrialReason(e.target.value)} /><Button variant="outline" disabled={busy || trialReason.trim().length<3} onClick={()=>cancellation.mutate()}>Cancelar grátis e avisar aluno</Button>{cancellation.error && <p role="alert">{cancellation.error.message}</p>}</div>}
      {notice && <p role="status" className="text-sm font-semibold text-success">{notice}</p>}
      {(payment.error || access.error) && <p role="alert" className="text-sm text-destructive">{payment.error?.message ?? access.error?.message}</p>}
    </DialogContent></Dialog>
  </>;
}