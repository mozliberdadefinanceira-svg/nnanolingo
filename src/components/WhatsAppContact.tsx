import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { COUNTRIES, countryOf, limitNationalPhone } from "@/lib/account";
import { whatsappNumber } from "@/lib/student-controls";
import { getMyContact, saveWhatsApp } from "@/lib/student-controls.functions";

export function WhatsAppContact({ onFinish }: { onFinish?: () => void | Promise<void> }) {
  const { data, isPending, error } = useQuery({ queryKey: ["my-contact"], queryFn: () => getMyContact() });
  const [country, setCountry] = useState("MZ"), [number, setNumber] = useState("");
  const [saved, setSaved] = useState(false);
  const edited = useRef(false);
  const client = useQueryClient(), save = useServerFn(saveWhatsApp);
  useEffect(() => {
    if (!data || edited.current) return;
    const c = data.whatsapp ? [...COUNTRIES].sort((a,b) => b.dial.length-a.dial.length).find(c => data.whatsapp?.startsWith(`+${c.dial}`)) : countryOf(data.country);
    setCountry(c?.code ?? data.country);
    setNumber(data.whatsapp && c ? data.whatsapp.slice(c.dial.length + 1) : "");
  }, [data]);
  const c = countryOf(country), phone = whatsappNumber(number, country);
  const mutation = useMutation({ mutationFn: () => save({ data: { phone } }), onSuccess: async () => {
    setSaved(true); await client.invalidateQueries({ queryKey: ["my-contact"] }); await onFinish?.();
  } });
  return <section className="space-y-4 border-y border-border py-5" aria-label="Contacto WhatsApp">
    <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><MessageCircle className="text-primary" />O teu WhatsApp</h2>
    <p className="text-sm text-muted-foreground">Recebe apoio VIP pessoal da equipa NanoLingo. Podemos ajudar-te com dificuldades de acesso e orientar a recuperação da tua conta.</p>
    <p className="flex items-start gap-2 text-sm"><ShieldCheck className="size-5 shrink-0 text-primary" />O teu número fica privado, acessível apenas à equipa de suporte. Sem spam; nunca pedimos a tua palavra-passe ou códigos de segurança.</p>
    {isPending && <p role="status" className="text-sm text-muted-foreground">A carregar o teu contacto…</p>}
    <label className="block text-sm font-bold">País / indicativo<select aria-label="País do WhatsApp" disabled={isPending} value={country} onChange={e => { edited.current=true; setCountry(e.target.value); setNumber(""); setSaved(false); }} className="mt-1 h-11 w-full rounded-md border border-input bg-background px-3">{COUNTRIES.map(c => <option key={c.code} value={c.code}>{c.flag} {c.name} (+{c.dial})</option>)}</select></label>
    <label className="block text-sm font-bold">Número de WhatsApp<div className="mt-1 flex items-center gap-2"><span className="shrink-0">+{c.dial}</span><Input aria-label="Número de WhatsApp" disabled={isPending} type="tel" inputMode="tel" autoComplete="tel-national" value={number} onChange={e => { edited.current=true; setNumber(limitNationalPhone(e.target.value, c)); setSaved(false); }} /></div></label>
    {(mutation.error || error) && <p role="alert" className="text-sm text-destructive">{mutation.error?.message ?? error?.message}</p>}
    {saved && !onFinish && <p role="status" className="text-sm text-success">WhatsApp guardado.</p>}
    <Button className={`h-12 w-full ${onFinish ? "bg-[#25D366] text-white hover:bg-[#1ebe5a]" : ""}`} disabled={!phone || isPending || mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? "A guardar…" : onFinish ? "Guardar o meu número" : "Guardar WhatsApp"}</Button>
    {onFinish && <Button variant="ghost" className="w-full text-sm text-muted-foreground" disabled={mutation.isPending} onClick={() => void onFinish()}>Adicionar mais tarde</Button>}
  </section>;
}