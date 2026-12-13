import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, Copy, MessageCircle, Upload, WalletCards } from "lucide-react";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { calculateLilas, lilasSupportLink, minimumPurchase, maximumPurchase, type LilasCountry, type LilasMethod } from "@/lib/lilas";
import { lilasOverviewQuery } from "@/lib/lilas-query";
import { submitLilasPurchase } from "@/lib/lilas.functions";
import { METHODS } from "@/lib/plans";

export const Route = createFileRoute("/_authenticated/lilas")({
  head: () => ({ meta: [
    { title: "Comprar Lilas — NanoLingo" },
    { name: "description", content: "Compra Lilas para o Teacher Nano com M-Pesa, e-Mola, banco ou Pix." },
    { property: "og:title", content: "Comprar Lilas — NanoLingo" },
    { property: "og:description", content: "Carteira de Lilas e envio de comprovativo para análise da equipa NanoLingo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(lilasOverviewQuery),
  pendingComponent: () => <Shell><p role="status" className="p-8 text-center text-muted-foreground">A carregar a tua carteira…</p></Shell>,
  component: LilasWallet,
});

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  if (!value) return null;
  return <div className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-0">
    <div className="min-w-0"><p className="text-xs text-muted-foreground">{label}</p><p className="break-all font-mono font-bold">{value}</p></div>
    <Button type="button" size="sm" variant={copied ? "default" : "outline"} aria-label={`Copiar ${label}`} onClick={() => { void navigator.clipboard?.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>{copied ? <><Check />Copiado</> : <><Copy />Copiar</>}</Button>
  </div>;
}

function Countdown({ createdAt }: { createdAt: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const remaining = Math.max(0, new Date(createdAt).getTime() + 24 * 60 * 60 * 1000 - now);
  const hours = Math.floor(remaining / 3600000), minutes = Math.floor(remaining / 60000) % 60, seconds = Math.floor(remaining / 1000) % 60;
  return <p className="font-mono text-lg font-bold" aria-label="Tempo restante de análise">{String(hours).padStart(2,"0")}:{String(minutes).padStart(2,"0")}:{String(seconds).padStart(2,"0")}</p>;
}

function LilasWallet() {
  const { data } = useSuspenseQuery(lilasOverviewQuery);
  const client = useQueryClient();
  const [country, setCountry] = useState<LilasCountry>(data.country);
  const [method, setMethod] = useState<LilasMethod>(data.country === "BR" ? "pix" : "mpesa");
  const [amount, setAmount] = useState("");
  const [proofText, setProofText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const numericAmount = Number(amount.replace(",", ".")) || 0;
  const lilas = calculateLilas(numericAmount, country);
  const minimum = minimumPurchase(country);
  const maximum = maximumPurchase(country);
  const support = lilasSupportLink(data.supportNumber, "Olá, suporte NanoLingo. Enviei um pedido de Lilas e gostaria de acelerar a ativação.");

  const submit = useMutation({
    mutationFn: async () => {
      let proofPath = "";
      if (file) {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) throw new Error("Entra outra vez para enviar o comprovativo.");
        proofPath = `${auth.user.id}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
        const uploaded = await supabase.storage.from("payment-proofs").upload(proofPath, file, { contentType: file.type });
        if (uploaded.error) throw new Error("Não foi possível anexar a imagem. Escolhe uma imagem até 10 MB.");
      }
      return submitLilasPurchase({ data: { country, method, amount: numericAmount, proofText, proofPath } });
    },
    onSuccess: async () => {
      setError(""); setAmount(""); setProofText(""); setFile(null);
      await client.invalidateQueries({ queryKey: ["lilas-overview"] });
    },
    onError: (cause) => setError(cause instanceof Error ? cause.message : "Não foi possível enviar."),
  });

  const changeCountry = (next: LilasCountry) => { setCountry(next); setMethod(next === "BR" ? "pix" : "mpesa"); };
  const mobileMethod = method === "emola" ? "emola" : "mpesa";
  const payment = country === "BR"
    ? { title: "Pix", fields: [["Chave Pix", data.pixKey], ["Nome do titular", data.settings.br.holder]] as const }
    : method === "bank"
      ? { title: "Transferência bancária", fields: [["Banco", data.settings.mz.bank.bank], ["Conta", data.settings.mz.bank.account], ["NIB", data.settings.mz.bank.nib], ["Nome do titular", data.settings.mz.bank.holder]] as const }
      : { title: METHODS[mobileMethod], fields: [[`Número ${METHODS[mobileMethod]}`, data.settings.mz[mobileMethod].number], ["Nome do titular", data.settings.mz[mobileMethod].holder]] as const };

  return <Shell guide={false} payments={false}>
    <Link to="/teacher-nano" className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground"><ArrowLeft className="size-4" />Teacher Nano</Link>
    <div className="mb-5 flex items-center justify-between gap-3">
      <div><h1 className="font-display text-3xl font-bold">As minhas Lilas</h1><p className="text-sm text-muted-foreground">1 Lila = 1 MT = R$ 0,10. Só se gastam no Teacher Nano.</p></div>
      <span className="flex items-center gap-2 rounded-full bg-secondary px-4 py-2 font-display text-xl font-bold"><WalletCards className="size-5" />{data.balance}</span>
    </div>

    {data.notifications.some((notice) => !notice.read_at) && <section className="mb-5 rounded-2xl border border-primary bg-secondary p-4" aria-label="Avisos de Lilas">
      <h2 className="mb-2 font-bold">Avisos da equipa</h2>{data.notifications.filter((notice) => !notice.read_at).map((notice) => <p key={notice.id} className="border-t border-border py-2 text-sm first:border-0">{notice.message}</p>)}
    </section>}

    {data.requests.length > 0 && <section className="mb-6 grid gap-3" aria-label="Pedidos de Lilas">
      <h2 className="font-display text-xl font-bold">Os teus pedidos</h2>
      {data.requests.map((request) => <article key={request.id} className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center justify-between gap-2"><b>{request.lilas} Lilas · {request.country === "BR" ? `R$ ${request.amount}` : `${request.amount} MT`}</b><span className="text-xs font-bold">{request.status === "pending" ? "Em análise" : request.status === "approved" ? "Aprovado" : "Recusado"}</span></div>
        {request.status === "pending" && <div className="mt-3 rounded-xl bg-secondary p-3"><p className="text-sm font-semibold">O seu pagamento está em análise pela equipa NanoLingo. Em breve as suas Lilas serão liberadas.</p><div className="mt-2 flex items-center justify-between gap-3"><span className="text-xs text-muted-foreground">Análise em até 24 horas; pode ser aprovada antes.</span><Countdown createdAt={request.created_at} /></div></div>}
        {request.status === "rejected" && <p className="mt-3 text-sm text-destructive">Motivo: {request.rejection_reason}</p>}
        {request.ai_note && <p className="mt-2 text-xs text-muted-foreground">{request.ai_note}</p>}
      </article>)}
    </section>}

    <section className="grid gap-4 rounded-3xl border border-border bg-card p-5">
      <div><h2 className="font-display text-2xl font-bold">Comprar Lilas</h2><p className="text-sm text-muted-foreground">Escreve o valor e vê logo quantas Lilas recebes.</p></div>
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant={country === "MZ" ? "default" : "outline"} onClick={() => changeCountry("MZ")}>🇲🇿 Moçambique</Button>
        <Button type="button" variant={country === "BR" ? "default" : "outline"} onClick={() => changeCountry("BR")}>🇧🇷 Brasil</Button>
      </div>
      <label className="grid gap-1 text-sm font-semibold">Valor ({country === "BR" ? "R$" : "MT"})<Input type="number" min={minimum} max={maximum} step="0.01" inputMode="decimal" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={String(minimum)} /></label>
      <p className="rounded-2xl bg-secondary p-4 text-center font-display text-2xl font-bold">Recebes {lilas} Lilas</p>
      <p className="text-xs text-muted-foreground">Mínimo: {minimum} · máximo por compra: {maximum} {country === "BR" ? "R$" : "MT"}.</p>
      <div className="grid grid-cols-3 gap-2">{(country === "BR" ? ["pix"] : ["mpesa","emola","bank"]).map((item) => <Button type="button" key={item} variant={method === item ? "default" : "outline"} className="h-auto whitespace-normal px-2" onClick={() => setMethod(item as LilasMethod)}>{METHODS[item as LilasMethod]}</Button>)}</div>
      <div className="rounded-2xl border border-border p-4"><h3 className="font-bold">Pagar com {payment.title}</h3>{payment.fields.map(([label, value]) => <CopyRow key={label} label={label} value={value} />)}</div>
      <label className="grid gap-1 text-sm font-semibold">Comprovativo em texto<Textarea value={proofText} onChange={(event) => setProofText(event.target.value)} maxLength={6000} rows={4} placeholder="Cola aqui a mensagem de confirmação da transferência…" /></label>
      <p className="text-center text-xs font-bold text-muted-foreground">ou</p>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-input px-3 py-5 text-sm font-semibold"><Upload className="size-5" />{file ? file.name : "Anexar imagem do comprovativo"}<input type="file" accept="image/*" className="sr-only" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></label>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button size="lg" disabled={submit.isPending || numericAmount < minimum || numericAmount > maximum || (!proofText.trim() && !file)} onClick={() => submit.mutate()}>{submit.isPending ? "A analisar o comprovativo…" : "Enviar para análise"}</Button>
      <p className="text-center text-xs text-muted-foreground">A IA verifica o primeiro nome do destinatário e o valor. A equipa faz a confirmação final.</p>
    </section>
    {support && <Button asChild variant="outline" className="mt-5 w-full"><a href={support} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar com o suporte pelo WhatsApp</a></Button>}
  </Shell>;
}
