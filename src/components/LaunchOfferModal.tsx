import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Check, Flame, X } from "lucide-react";
import { claimLaunchOffer, getCheckout } from "@/lib/plans.functions";
import { activeLaunchOffer, countdownText, LAUNCH_OFFER_NOTICE, REGULAR_MT, useNow } from "@/lib/launch-offer";
import { useInstallation } from "@/lib/install";

const SEEN = "nanolingo:offer-dismissed";

/** Shows the direct-account launch promotion once per visit while its 24-hour timer runs. */
export function LaunchOfferModal() {
  const { data: offer } = useQuery({ queryKey: ["launch-offer-claim"], queryFn: () => claimLaunchOffer(), staleTime: Infinity, retry: false });
  const now = useNow();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (offer && activeLaunchOffer(offer, new Date()) && sessionStorage.getItem(SEEN) !== offer.expires_at) setOpen(true);
  }, [offer]);
  if (offer === null) return <StandardPlansModal />;
  if (!open || !offer) return null;
  const close = () => { sessionStorage.setItem(SEEN, offer.expires_at); setOpen(false); };
  const active = activeLaunchOffer(offer, now);
  const plans = [
    { name: "Plano Básico", price: offer.basic_price, regular: REGULAR_MT.basic, perks: ["Todas as classes · 3 meses", "10 Lilas para o Teacher Nano"] },
    { name: "Plano Avançado", price: offer.advanced_price, regular: REGULAR_MT.advanced, perks: ["Todas as classes · 6 meses", "30 Lilas para o Teacher Nano"], best: true },
  ];
  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Promoção de lançamento">
    <div className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-accent bg-card p-5 shadow-2xl animate-in fade-in zoom-in-95">
      <button type="button" onClick={close} aria-label="Fechar" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/70"><X className="size-5" /></button>
      <div className="mx-auto mb-2 grid size-14 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg"><Flame className="size-8" /></div>
      <h2 className="text-center  text-2xl font-extrabold text-primary">{active ? "Oferta exclusiva para ti!" : "A promoção terminou"}</h2>
      {active ? <>
        <p className="mt-1 text-center text-sm font-semibold text-muted-foreground">Preço especial de boas-vindas. Termina em:</p>
        <time aria-label="Tempo restante da promoção" className="mx-auto mt-2 block w-fit rounded-2xl px-4 py-2 bg-secondary text-4xl font-bold tabular-nums text-foreground">{countdownText(offer.expires_at, now)}</time>
        <p className="mt-3 text-center text-sm">{LAUNCH_OFFER_NOTICE}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {plans.map(p => <div key={p.name} className={`relative rounded-2xl border-2 p-3 text-center ${p.best ? "border-accent bg-accent/10" : "border-border"}`}>
            {p.best && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase text-accent-foreground">Mais completo</span>}
            <p className="text-sm font-bold">{p.name}</p>
            <del className="mt-2 block text-sm text-muted-foreground">{p.regular} MT</del><p className="mt-1  text-3xl font-extrabold text-primary">{p.price}<span className="text-base"> MT</span></p>
            <ul className="mt-2 space-y-1 text-left text-xs">{p.perks.map(k => <li key={k} className="flex gap-1"><Check className="size-3.5 shrink-0 text-success" />{k}</li>)}</ul>
          </div>)}
        </div>
      </> : <p className="mt-2 text-center text-sm text-muted-foreground">Os planos voltaram aos valores normais.</p>}
      <Link to="/planos" onClick={close} className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-primary  text-lg font-extrabold text-primary-foreground shadow-lg transition-transform active:scale-95">{active ? "Ativar agora" : "Ver planos"}</Link>
      <button type="button" onClick={close} className="mt-2 w-full py-2 text-sm font-semibold text-muted-foreground">Pagar mais tarde</button>
    </div>
  </div>;
}

/** Prominent top-of-page promo bar with a glowing red countdown while the offer runs. */
export function LaunchOfferBanner() {
  const { standalone } = useInstallation();
  const { data: offer } = useQuery({ queryKey: ["launch-offer-claim"], queryFn: () => claimLaunchOffer(), staleTime: Infinity, retry: false });
  const now = useNow();
  if (!offer || !activeLaunchOffer(offer, now)) return null;
  return <Link to="/planos" className={`sticky ${standalone ? "top-2" : "top-16"} z-30 mb-4 block rounded-3xl border border-primary bg-card p-4 text-center text-foreground shadow-sm`}>
    <p className="flex items-center justify-center gap-1 text-sm font-extrabold uppercase tracking-wide"><Flame className="size-5 text-primary" /> Promoção de lançamento</p>
    <p className="mt-1  text-lg font-bold">Básico <del className="text-sm text-muted-foreground">197 MT</del> <b className="text-2xl">{offer.basic_price} MT</b> · Avançado <del className="text-sm text-muted-foreground">329 MT</del> <b className="text-2xl">{offer.advanced_price} MT</b></p>
    <p className="mt-2 text-xs">{LAUNCH_OFFER_NOTICE}</p>
    <p className="mt-1 text-xs font-semibold text-muted-foreground">Termina em</p>
    <time aria-label="Tempo restante da promoção" className="block text-3xl font-bold tabular-nums text-primary">{countdownText(offer.expires_at, now)}</time>
  </Link>;
}

const STD_SEEN = "nanolingo:plans-card-dismissed";
const fmt = (v: string, br: boolean) => (v ? `${v} ${br ? "R$" : "MT"}` : "—");

/** Accounts without the launch offer (e.g. invited ones) see the official plans at normal prices, once per visit. */
function StandardPlansModal() {
  const { data } = useQuery({ queryKey: ["checkout"], queryFn: () => getCheckout(), staleTime: 60_000, retry: false });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (data && data.plan === "free" && sessionStorage.getItem(STD_SEEN) !== "1") setOpen(true);
  }, [data]);
  if (!open || !data) return null;
  const close = () => { sessionStorage.setItem(STD_SEEN, "1"); setOpen(false); };
  const br = data.country === "BR";
  const prices = br ? data.settings.br : data.settings.mz;
  const plans = [
    { name: "Plano Básico", price: fmt(String(prices.basic ?? ""), br), about: "Para começar a falar inglês no dia a dia.", perks: ["Aulas essenciais por voz", "Pronúncia guiada com leitura em português", "Exercícios e revisão"] },
    { name: "Plano Avançado", price: fmt(String(prices.advanced ?? ""), br), about: "Para quem quer o percurso completo.", perks: ["Todas as classes e temas", "Avaliações, exames e certificados", "Tudo do Plano Básico"], best: true },
  ];
  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-foreground/40 p-3 sm:items-center" role="dialog" aria-modal="true" aria-label="Escolhe o teu plano">
    <div className="relative max-h-[94vh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-primary bg-card p-5 shadow-2xl animate-in fade-in zoom-in-95">
      <button type="button" onClick={close} aria-label="Fechar" className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-muted text-muted-foreground hover:bg-muted/70"><X className="size-5" /></button>
      <h2 className="pr-8  text-2xl font-extrabold text-primary">Escolhe o teu plano</h2>
      <p className="mt-1 text-sm text-muted-foreground">Paga por M-Pesa, e-Mola, transferência ou Pix e desbloqueia as aulas.</p>
      <div className="mt-4 space-y-3">
        {plans.map(p => <div key={p.name} className={`relative rounded-2xl border-2 p-4 ${p.best ? "border-accent bg-accent/10" : "border-border"}`}>
          {p.best && <span className="absolute -top-3 right-4 rounded-full bg-accent px-2 py-0.5 text-[10px] font-extrabold uppercase text-accent-foreground">Mais completo</span>}
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-2"><p className="min-w-0 font-bold">{p.name}</p><p className="shrink-0  text-2xl font-extrabold text-primary">{p.price}</p></div>
          <p className="mt-1 text-xs text-muted-foreground">{p.about}</p>
          <ul className="mt-2 space-y-1 text-sm">{p.perks.map(k => <li key={k} className="flex gap-1.5"><Check className="mt-0.5 size-4 shrink-0 text-success" />{k}</li>)}</ul>
        </div>)}
      </div>
      <Link to="/planos" onClick={close} className="mt-5 flex h-14 w-full items-center justify-center rounded-2xl bg-primary  text-lg font-extrabold text-primary-foreground shadow-lg active:scale-95">Escolher e pagar</Link>
      <button type="button" onClick={close} className="mt-2 w-full py-2 text-sm font-semibold text-muted-foreground">Pagar mais tarde</button>
    </div>
  </div>;
}
