import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Check, Coins, FileText, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getAdminLilasPanel, adjustStudentLilas, reviewLilasPurchase, saveLilasPrices } from "@/lib/lilas.functions";
import { METHODS } from "@/lib/plans";

const panelQuery = queryOptions({ queryKey: ["admin-lilas"], queryFn: () => getAdminLilasPanel(), staleTime: 0, retry: false });
export const Route = createFileRoute("/_authenticated/administracao_/lilas")({
  head: () => ({ meta: [
    { title: "Administrar Lilas — NanoLingo" },
    { name: "description", content: "Aprovação de compras, preços e ajustes da carteira de Lilas." },
    { property: "og:title", content: "Administrar Lilas — NanoLingo" },
    { property: "og:description", content: "Gestão protegida das Lilas dos alunos NanoLingo." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex, nofollow" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(panelQuery),
  pendingComponent: () => <p role="status" className="p-8 text-center text-muted-foreground">A carregar Lilas…</p>,
  component: AdminLilas,
});

function AdminLilas() {
  const { data } = useSuspenseQuery(panelQuery);
  const client = useQueryClient();
  const [filter, setFilter] = useState<"pending" | "all">("pending");
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [studentId, setStudentId] = useState("");
  const [delta, setDelta] = useState("");
  const [adjustReason, setAdjustReason] = useState("");
  const [prices, setPrices] = useState(data.prices);
  const [notice, setNotice] = useState("");
  const refresh = async () => { await client.invalidateQueries({ queryKey: ["admin-lilas"] }); await client.invalidateQueries({ queryKey: ["lilas-overview"] }); };
  const review = useMutation({ mutationFn: (input: { id: string; approve: boolean; reason: string }) => reviewLilasPurchase({ data: input }), onSuccess: async (_result, variables) => { setNotice(variables.approve ? "Lilas libertadas ao aluno." : "Pedido recusado e motivo enviado ao aluno."); setRejectId(null); setReason(""); await refresh(); }, onError: (error) => setNotice(error.message) });
  const adjust = useMutation({ mutationFn: (input: { userId: string; delta: number; reason: string }) => adjustStudentLilas({ data: input }), onSuccess: async () => { setNotice("Saldo ajustado e aluno notificado com o motivo."); setDelta(""); setAdjustReason(""); await refresh(); }, onError: (error) => setNotice(error.message) });
  const savePrices = useMutation({ mutationFn: (input: typeof prices) => saveLilasPrices({ data: input }), onSuccess: async () => { setNotice("Preços das Lilas guardados."); await refresh(); }, onError: (error) => setNotice(error.message) });
  const visible = filter === "pending" ? data.requests.filter((request) => request.status === "pending") : data.requests;

  return <main className="mx-auto max-w-6xl p-5 sm:p-8">
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-primary">NanoLingo · Administração</p><h1 className="font-display text-3xl font-bold">Lilas</h1></div><Button variant="outline" asChild><Link to="/administracao"><ArrowLeft />Alunos</Link></Button></div>
    {notice && <p role="status" className="mb-4 rounded-xl bg-secondary p-3 text-sm font-semibold">{notice}</p>}

    <section className="mb-7 rounded-2xl border border-border bg-card p-5"><h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold"><Coins />Preços do Teacher Nano</h2><div className="grid gap-3 sm:grid-cols-3">
      <label className="grid gap-1 text-sm font-semibold">Texto (Lilas/mensagem)<Input type="number" min={0} value={prices.textPrice} onChange={(event) => setPrices({ ...prices, textPrice: Number(event.target.value) })} /></label>
      <label className="grid gap-1 text-sm font-semibold">Económico (Lilas/minuto)<Input type="number" min={0} value={prices.economyPerMinute} onChange={(event) => setPrices({ ...prices, economyPerMinute: Number(event.target.value) })} /></label>
      <label className="grid gap-1 text-sm font-semibold">Premium (Lilas/minuto)<Input type="number" min={0} value={prices.premiumPerMinute} onChange={(event) => setPrices({ ...prices, premiumPerMinute: Number(event.target.value) })} /></label>
    </div><Button className="mt-4" disabled={savePrices.isPending} onClick={() => savePrices.mutate(prices)}><Save />Guardar preços</Button></section>

    <section className="mb-8 rounded-2xl border border-border bg-card p-5"><h2 className="font-display text-xl font-bold">Atribuir, diminuir ou ajustar</h2><p className="mb-4 text-sm text-muted-foreground">Usa um número positivo para dar Lilas e negativo para descontar. O motivo é sempre enviado ao aluno.</p><div className="grid gap-3 sm:grid-cols-2">
      <label className="grid gap-1 text-sm font-semibold">Aluno<select className="rounded-md border border-input bg-background p-2" value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">Escolher aluno</option>{data.students.map((student) => <option key={student.id} value={student.id}>{student.name || student.contact} · {student.balance} Lilas</option>)}</select></label>
      <label className="grid gap-1 text-sm font-semibold">Quantidade (+ ou −)<Input type="number" value={delta} onChange={(event) => setDelta(event.target.value)} placeholder="100 ou -50" /></label>
      <label className="grid gap-1 text-sm font-semibold sm:col-span-2">Motivo / mensagem pronta para o aluno<Textarea value={adjustReason} onChange={(event) => setAdjustReason(event.target.value)} placeholder="Ex.: Oferta de boas-vindas / Correção de uma cobrança duplicada" /></label>
    </div><Button className="mt-3" disabled={adjust.isPending || !studentId || !Number(delta) || adjustReason.trim().length < 3} onClick={() => adjust.mutate({ userId: studentId, delta: Number(delta), reason: adjustReason })}>Ajustar e notificar</Button></section>

    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl font-bold">Pedidos de compra</h2><div className="flex gap-2"><Button variant={filter === "pending" ? "default" : "outline"} onClick={() => setFilter("pending")}>Pendentes</Button><Button variant={filter === "all" ? "default" : "outline"} onClick={() => setFilter("all")}>Todos</Button></div></div>
    <div className="grid gap-3">{visible.map((request) => <article key={request.id} className="rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap justify-between gap-2"><div><p className="font-bold">{request.name || request.contact}</p><p className="text-sm">{request.country === "BR" ? `R$ ${request.amount}` : `${request.amount} MT`} · {request.lilas} Lilas · {METHODS[request.method as keyof typeof METHODS]}</p><p className="text-xs text-muted-foreground">{new Date(request.created_at).toLocaleString("pt-PT")} · {request.status}</p></div><b className="text-primary">{request.ai_lilas ? `IA: ${request.ai_lilas} Lilas` : "IA: sem cálculo"}</b></div>
      <p className="mt-2 text-sm">Destinatário cadastrado: <b>{request.recipient_name || "não cadastrado"}</b></p>{request.ai_note && <p className="mt-1 text-xs text-muted-foreground">{request.ai_note}</p>}
      {request.proof_text && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-muted p-3 text-sm">{request.proof_text}</p>}{request.proofUrl && <a href={request.proofUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-primary underline"><FileText className="size-4" />Ver imagem</a>}
      {request.rejection_reason && <p className="mt-2 text-sm text-destructive">Motivo: {request.rejection_reason}</p>}
      {request.status === "pending" && <div className="mt-3 flex flex-wrap gap-2"><Button size="sm" disabled={review.isPending} onClick={() => review.mutate({ id: request.id, approve: true, reason: "" })}><Check />Aprovar e libertar Lilas</Button><Button size="sm" variant="outline" onClick={() => { setRejectId(rejectId === request.id ? null : request.id); setReason(""); }}><X />Recusar</Button></div>}
      {rejectId === request.id && <div className="mt-3 grid gap-2 rounded-xl bg-muted p-3"><label className="grid gap-1 text-sm font-semibold">Motivo obrigatório, visível ao aluno<Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Ex.: O nome do destinatário não confere com o comprovativo." /></label><Button variant="destructive" disabled={reason.trim().length < 3 || review.isPending} onClick={() => review.mutate({ id: request.id, approve: false, reason })}>Confirmar recusa</Button></div>}
    </article>)}{visible.length === 0 && <p className="py-10 text-center text-muted-foreground">Não há pedidos nesta lista.</p>}</div>
  </main>;
}
