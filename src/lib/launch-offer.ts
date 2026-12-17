import { useEffect, useState } from "react";
import { z } from "zod";
import type { PaymentSettings } from "./payments";
import type { PaidPlan } from "./plans";

/** The 24-hour welcome prices the server snapshot holds for one account. */
export const launchOfferSchema = z.object({ basic_price: z.number(), advanced_price: z.number(), premium_price: z.number().default(497), created_at: z.string(), expires_at: z.string() });
export type LaunchOffer = z.infer<typeof launchOfferSchema>;
export const offerPrice = (offer: LaunchOffer, plan: PaidPlan) => (plan === "basic" ? offer.basic_price : plan === "advanced" ? offer.advanced_price : offer.premium_price);

export const LAUNCH_OFFER_NOTICE = "Esta promoção é válida por 24 horas. Depois desse período, o preço voltará ao normal.";
export const REGULAR_MT = { basic: "197", advanced: "329", premium: "549" } as const;
/** Brazil has no welcome promotion; only the annual plan has a built-in price, the others come from the administrator. */
export const REGULAR_BR = { basic: "", advanced: "", premium: "59,90" } as const;

export const activeLaunchOffer = (offer: LaunchOffer | null | undefined, now: Date) =>
  !!offer && new Date(offer.expires_at).getTime() > now.getTime();

export function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

/** Personalized prices apply only to active Mozambican direct-account offers. */
export function planPrice(settings: PaymentSettings, plan: PaidPlan, country: "mz" | "br", offer: LaunchOffer | null | undefined, now: Date): string {

  if (country === "mz" && activeLaunchOffer(offer, now) && offer) return String(offerPrice(offer, plan));
  return settings[country][plan] || (country === "mz" ? REGULAR_MT[plan] : REGULAR_BR[plan]);
}

export function countdownText(expiresAt: string, now: Date): string {
  const seconds = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now.getTime()) / 1000));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
}
