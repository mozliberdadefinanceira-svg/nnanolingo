import { activeLaunchOffer, countdownText, LAUNCH_OFFER_NOTICE, useNow, type LaunchOffer } from "@/lib/launch-offer";

export function LaunchOfferBanner({ offer, now: suppliedNow }: { offer: LaunchOffer | null | undefined; now?: Date }) {
  const tickingNow = useNow();
  const now = suppliedNow ?? tickingNow;
  if (!offer || !activeLaunchOffer(offer, now)) return null;
  return <aside role="status" className="mb-5 rounded-2xl border-2 border-accent bg-accent/10 p-4 text-center shadow-sm">
    <p className=" text-xl font-extrabold text-primary">🔥 Promoção exclusiva só para ti!</p>
    <p className="mt-1 text-sm font-semibold">{LAUNCH_OFFER_NOTICE}</p>
    <time aria-label="Tempo restante da promoção" className="mt-2 block  text-3xl font-extrabold tabular-nums text-primary">{countdownText(offer.expires_at, now)}</time>
    <p className="mt-1 text-xs font-semibold text-muted-foreground">Quando o tempo terminar, o valor volta ao preço normal.</p>
  </aside>;
}
