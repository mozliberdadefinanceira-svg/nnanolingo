import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAID_PLANS, PLAN_LABEL, PROMOTIONAL_NOTICE, ADVANCED_NOTICE, purchasablePlans, type Plan } from "@/lib/plans";
import type { PaymentSettings } from "@/lib/payments";
import { activeLaunchOffer, countdownText, LAUNCH_OFFER_NOTICE, REGULAR_MT, planPrice, type LaunchOffer } from "@/lib/launch-offer";

export type PaidPlan = Exclude<Plan, "free">;

const BENEFITS: Record<PaidPlan, string[]> = {
  basic: ["Acesso a todas as classes", "Aulas, jogos, exercícios e exames", "Certificado oficial ao concluir o nível elegível", "3 meses de acesso", "10 Lilas para falar com o Teacher Nano"],
  advanced: ["Acesso a todas as classes", "Aulas, jogos, exercícios e exames", "Certificado oficial ao concluir o nível elegível", "6 meses de acesso", "30 Lilas para falar com o Teacher Nano"],
  premium: ["O curso inteiro, até terminares", "Aulas, jogos, exercícios e exames", "Certificado oficial ao concluir o nível elegível", "1 ano de acesso", "80 Lilas para falar com o Teacher Nano"],
};

export function PlanOffers({ currentPlan, settings, pending = false, offer, now = new Date(), onSelect }: {
  currentPlan: Plan;
  settings: PaymentSettings;
  pending?: boolean;
  offer?: LaunchOffer | null;
  now?: Date;
  onSelect: (plan: PaidPlan) => void;
}) {
  const options = purchasablePlans(currentPlan);
  const promoted = activeLaunchOffer(offer, now);

  const price = (plan: PaidPlan, country: "mz" | "br") => {
    const value = planPrice(settings, plan, country, offer, now);
    if (!value) return "—";
    return country === "mz" ? `${value} MT` : `R$ ${value}`;
  };

  return (
    <div className="mt-4 grid gap-4">
      {promoted && offer && <aside className="rounded-2xl border border-primary bg-primary/5 p-4 text-center"><p className="font-bold text-primary">Boas-vindas a Moçambique 🇲🇿</p><time aria-label="Tempo restante da promoção" className="mt-2 block text-3xl font-bold tabular-nums text-foreground">{countdownText(offer.expires_at, now)}</time><p className="mt-2 text-sm">{LAUNCH_OFFER_NOTICE}</p></aside>}
      <p className="rounded-2xl bg-secondary p-4 text-sm font-semibold">{PROMOTIONAL_NOTICE}</p>
      {PAID_PLANS.map((plan) => {
        const purchasable = options.includes(plan);
        const disabled = !purchasable || pending;
        return (
          <article key={plan} className={`flex flex-col rounded-2xl border-2 p-5 ${plan === "advanced" ? "border-primary bg-primary/5" : plan === "premium" ? "border-accent bg-accent/10" : "border-border bg-card"}`}>
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-2xl font-bold">Plano {PLAN_LABEL[plan]}</h2>
              {plan !== "basic" && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-bold text-primary-foreground">{plan === "premium" ? "1 ano · curso inteiro" : "Mais vantajoso"}</span>}
            </div>
            <p className="mt-2 text-2xl font-bold text-primary">
              {promoted && <del className="mr-2 text-base font-medium text-muted-foreground">{settings.mz[plan] || REGULAR_MT[plan]} MT</del>}🇲🇿 {price(plan, "mz")} <span className="text-muted-foreground">·</span> 🇧🇷 {price(plan, "br")}
            </p>

            <ul className="mt-3 flex-1 space-y-1.5 text-sm">
              {BENEFITS[plan].map((benefit) => <li key={benefit} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{benefit}</li>)}
            </ul>
            {plan === "basic" && <p className="mt-3 rounded-xl bg-accent/15 p-3 text-sm font-semibold">Ao renovar depois dos 3 meses, valem os preços em vigor.</p>}
            {plan === "advanced" && <p className="mt-3 rounded-xl bg-primary/10 p-3 text-sm font-semibold">{ADVANCED_NOTICE}</p>}
            {plan === "premium" && <p className="mt-3 rounded-xl bg-accent/15 p-3 text-sm font-semibold">Um ano inteiro para estudar o curso até ao fim, com 80 Lilas assim que o pagamento é confirmado. Ao completar um ano, o acesso fecha até renovares.{promoted ? "" : " No Brasil o pagamento é por Pix."}</p>}
            <Button size="lg" className="mt-5 w-full" disabled={disabled} onClick={() => onSelect(plan)}>
              {pending ? "Comprovativo em análise" : purchasable ? currentPlan === plan ? "Renovar com novo comprovante" : "Fazer pagamento" : "Plano já ativo"}
            </Button>
          </article>
        );
      })}
    </div>
  );
}
