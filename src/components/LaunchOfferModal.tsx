import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, Flame, X } from "lucide-react";
import { claimLaunchOffer, getCheckout } from "@/lib/plans.functions";
import { activeLaunchOffer, countdownText, LAUNCH_OFFER_NOTICE, offerPrice, planPrice, REGULAR_MT, useNow } from "@/lib/launch-offer";
import { PAID_PLANS, PLAN_BENEFITS, PLAN_LABEL } from "@/lib/plans";
import { useInstallation } from "@/lib/install";

import { offerDismissed, plansCardDue, rememberOfferDismissed, rememberPlansCardDismissed } from "@/lib/offer-dismissal";

/** Shows the direct-account launch promotion once: after the learner closes it, only the slim top bar remains. */
export function LaunchOfferModal() {
  const { data: offer } = useQuery({ queryKey: ["launch-offer-claim"], queryFn: () => claimLaunchOffer(), staleTime: Infinity, retry: false });
  const now = useNow();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (offer && activeLaunchOffer(offer, new Date()) && !offerDismissed(offer.expires_at)) setOpen(true);
  }, [offer]);
  if (offer === null) return <StandardPlansModal />;
  if (!open || !offer) return null;
  const close = () => { rememberOfferDismissed(offer.expires_at); setOpen(false); };
  const active = activeLaunchOffer(offer, now);
  const plans = PAID_PLANS.map((id) => ({ id, name: `Plano ${PLAN_LABEL[id]}`, price: offerPrice(offer, id), regular: REGULAR_MT[id], perk: `Todas as classes · ${PLAN_BENEFITS[id].months === 12 ? "1 ano" : `${PLAN_BENEFITS[id].months} meses`} · ${PLAN_BENEFITS[id].lilas} Lilas` }));
  // Compact on purpose: one row per plan, so the whole card fits a small Android screen without scrolling.
  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Promoção de lançamento">
    <div className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto rounded-3xl border-2 border-accent bg-card p-4 shadow-2xl animate-in fade-in zoom-in-95">
      <button type="button" onClick={close} aria-label="Fechar" className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/70"><X className="size-4" /></button>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 pr-9">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><Flame className="size-5" /></span>
        <div className="min-w-0"><h2 className="text-lg font-extrabold leading-tight text-primary">{active ? "Oferta exclusiva para ti!" : "A promoção terminou"}</h2>
          {active && <p className="text-xs font-semibold text-muted-foreground">Termina em <time aria-label="Tempo restante da promoção" className="rounded-md bg-secondary px-1.5 py-0.5 text-sm font-bold tabular-nums text-foreground">{countdownText(offer.expires_at, now)}</time></p>}</div>
      </div>
      {active ? <>
        <ul className="mt-3 grid gap-1.5">
          {plans.map(p => <li key={p.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border-2 px-3 py-1.5 ${p.id === "premium" ? "border-accent bg-accent/10" : "border-border"}`}>
            <span className="min-w-0"><b className="block text-sm leading-tight">{p.name}{p.id === "premium" && <span className="ml-1.5 rounded-full bg-accent px-1.5 py-0.5 align-middle text-[9px] font-extrabold uppercase text-accent-foreground">1 ano</span>}</b><span className="block text-[11px] leading-snug text-muted-foreground">{p.perk}</span></span>
            <span className="text-right leading-none"><b className="block text-xl font-extrabold text-primary">{p.price}<span className="text-xs"> MT</span></b><del className="text-[11px] text-muted-foreground">{p.regular} MT</del></span>
          </li>)}
        </ul>
        <p className="mt-2 text-center text-[11px] leading-snug text-muted-foreground">{LAUNCH_OFFER_NOTICE}</p>
      </> : <p className="mt-2 text-center text-sm text-muted-foreground">Os planos voltaram aos valores normais.</p>}
      <Link to="/planos" onClick={close} className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-primary text-base font-extrabold text-primary-foreground shadow-lg transition-transform active:scale-95">{active ? "Ativar agora" : "Ver planos"}</Link>
      <button type="button" onClick={close} className="mt-1 w-full py-1.5 text-xs font-semibold text-muted-foreground">Pagar mais tarde</button>
    </div>
  </div>;
}

/** One-line promotion reminder at the top: small enough that nothing below it needs scrolling. */
export function LaunchOfferBanner() {
  const { standalone } = useInstallation();
  const { data: offer } = useQuery({ queryKey: ["launch-offer-claim"], queryFn: () => claimLaunchOffer(), staleTime: Infinity, retry: false });
  const now = useNow();
  if (!offer || !activeLaunchOffer(offer, now)) return null;
  return <Link to="/planos" aria-label="Promoção de lançamento: ver planos" className={`sticky ${standalone ? "top-2" : "top-16"} z-30 mb-3 grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 rounded-full border border-primary/40 bg-card px-3 py-1.5 text-xs text-foreground shadow-sm`}>
    <Flame className="size-4 shrink-0 text-primary" />
    <span className="truncate font-bold">Promoção · desde {offer.basic_price} MT</span>
    <time aria-label="Tempo restante da promoção" className="shrink-0 font-bold tabular-nums text-primary">{countdownText(offer.expires_at, now)}</time>
    <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
  </Link>;
}


/** Accounts without the launch offer (e.g. invited ones) see the official plans at normal prices; once closed, the card stays away for days. */
function StandardPlansModal() {
  const { data } = useQuery({ queryKey: ["checkout"], queryFn: () => getCheckout(), staleTime: 60_000, retry: false });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (data && data.plan === "free" && plansCardDue(new Date())) setOpen(true);
  }, [data]);
  if (!open || !data) return null;
  const close = () => { rememberPlansCardDismissed(new Date()); setOpen(false); };
  const br = data.country === "BR";
  const perks: Record<(typeof PAID_PLANS)[number], string> = { basic: "Todas as classes · 3 meses · 10 Lilas", advanced: "Todas as classes · 6 meses · 30 Lilas", premium: "O curso inteiro · 1 ano · 80 Lilas" };
  const plans = PAID_PLANS.map((id) => ({ id, name: `Plano ${PLAN_LABEL[id]}`, price: br ? (planPrice(data.settings, id, "br", null, new Date()) ? `R$ ${planPrice(data.settings, id, "br", null, new Date())}` : "—") : `${planPrice(data.settings, id, "mz", null, new Date())} MT`, perk: perks[id] }));
  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Escolhe o teu plano">
    <div className="relative max-h-[calc(100dvh-1.5rem)] w-full max-w-sm overflow-y-auto rounded-3xl border-2 border-primary bg-card p-4 shadow-2xl animate-in fade-in zoom-in-95">
      <button type="button" onClick={close} aria-label="Fechar" className="absolute right-2.5 top-2.5 grid size-8 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/70"><X className="size-4" /></button>
      <h2 className="pr-9 text-lg font-extrabold leading-tight text-primary">Escolhe o teu plano</h2>
      <p className="text-xs text-muted-foreground">Paga por M-Pesa, e-Mola, transferência ou Pix e desbloqueia as aulas.</p>
      <ul className="mt-3 grid gap-1.5">
        {plans.map(p => <li key={p.id} className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl border-2 px-3 py-1.5 ${p.id === "premium" ? "border-accent bg-accent/10" : "border-border"}`}>
          <span className="min-w-0"><b className="block text-sm leading-tight">{p.name}</b><span className="block text-[11px] leading-snug text-muted-foreground">{p.perk}</span></span>
          <b className="text-lg font-extrabold text-primary">{p.price}</b>
        </li>)}
      </ul>
      <Link to="/planos" onClick={close} className="mt-3 flex h-11 w-full items-center justify-center rounded-2xl bg-primary text-base font-extrabold text-primary-foreground shadow-lg active:scale-95">Escolher e pagar</Link>
      <button type="button" onClick={close} className="mt-1 w-full py-1.5 text-xs font-semibold text-muted-foreground">Pagar mais tarde</button>
    </div>
  </div>;
}
