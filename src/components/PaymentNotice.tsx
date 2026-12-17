import { useEffect, useSyncExternalStore } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";
import { getPaymentStatus } from "@/lib/plans.functions";
import { localAccountId, subscribeAccount } from "@/lib/local-account";
import { asPlan, paymentSupportLink, pendingSupportLink, PLAN_LABEL } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { useLessonAccess } from "@/lib/lesson-access-query";

const paidOr = (value: unknown) => { const plan = asPlan(value); return plan === "free" ? "basic" : plan; };

export function PaymentNotice({ statusOnly = false }: { statusOnly?: boolean } = {}) {
  const id = useSyncExternalStore(subscribeAccount, localAccountId, () => null);
  const client = useQueryClient();
  const { data: access } = useLessonAccess();
  const admin = access?.isAdmin === true;
  const { data } = useQuery({ queryKey: ["payment-status", id], enabled: Boolean(id) && !admin, queryFn: () => getPaymentStatus(), refetchInterval: 15000, staleTime: 0 });
  const request = data?.request;
  const onPlans = useRouterState({ select: (st) => st.location.pathname.startsWith("/planos") });
  useEffect(() => {
    if (!data) return;
    client.setQueryData(["my-plan"], data.plan);
    void client.invalidateQueries({ queryKey: ["checkout"] });
  }, [data?.plan, request?.id, request?.status, client]);
  if (admin || !access || !data) return null;
  if (request?.status === "pending" && request.ai_approved_at) return <aside role="status" className="mb-4 border-l-4 border-primary bg-secondary p-3 text-sm">
    <b>Pagamento pré-aprovado · Plano {PLAN_LABEL[asPlan(request.plan)]} liberado</b>
    <p className="mt-1">Já podes continuar a aprender. O administrador vai fazer a confirmação final.</p>
  </aside>;
  if (request?.status === "pending") return <aside role="status" className="mb-4 border-l-4 border-primary bg-secondary p-3 text-sm">
    <b>Pagamento à espera de aprovação</b>
    <p className="mt-1">O administrador vai analisar o teu pagamento. Para acelerar, fala com o suporte no WhatsApp. Se só enviaste o número da transação, reenvia com a imagem do comprovativo.</p>
    <div className="mt-3 flex flex-wrap gap-2">
      <Button asChild size="sm" className="h-auto whitespace-normal"><a href={pendingSupportLink(request.id)} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar com o suporte no WhatsApp</a></Button>
      {!onPlans && <Button asChild size="sm" variant="outline"><Link to="/planos" search={{ plan: paidOr(request.plan), step: "method" }}>Reenviar comprovativo</Link></Button>}
    </div>
  </aside>;
  if (!request || request.status === "approved") {
    if (data.plan !== "free" || statusOnly) return null;
    return <aside role="status" className="sticky top-0 z-30 -mx-5 mb-4 flex items-center justify-between gap-3 border-b border-primary/30 bg-primary px-5 py-3 text-sm text-primary-foreground shadow-md">
      <p className="min-w-0 font-semibold">Ainda não tens um plano ativo. Ativa um plano para continuar.</p>
      {!onPlans && <Button asChild size="sm" variant="secondary" className="shrink-0"><Link to="/planos">Ativar plano</Link></Button>}
    </aside>;
  }
  return <aside role="alert" className="mb-4 border-l-4 border-destructive bg-destructive/10 p-3 text-sm">
    <b>Pagamento recusado pelo administrador</b>
    <p className="mt-1 break-words">Motivo: {request.rejection_reason || "Contacta o suporte para saber mais."}</p>
    <p className="mt-1">O acesso associado a este comprovativo e as Lilas restantes desse plano foram retirados. Outros pagamentos válidos não são afetados.</p>
    <Button asChild variant="outline" className="mt-3 h-auto whitespace-normal"><a href={paymentSupportLink(request.id, request.rejection_reason)} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar com o suporte no WhatsApp</a></Button>
  </aside>;
}