import { useEffect, useState } from "react";
import type { PaymentSettings } from "./payments";
import type { Plan } from "./plans";

export type LaunchOffer = {
  basic_price: number;
  advanced_price: number;
  created_at: string;
  expires_at: string;
};

export const LAUNCH_OFFER_NOTICE = "Esta promoção é válida por 24 horas. Depois desse período, o preço voltará ao normal.";
export const REGULAR_MT = { basic: "197", advanced: "329" } as const;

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
export function planPrice(settings: PaymentSettings, plan: Exclude<Plan, "free">, country: "mz" | "br", offer: LaunchOffer | null | undefined, now: Date): string {

  if (country === "mz" && activeLaunchOffer(offer, now) && offer) return String(plan === "basic" ? offer.basic_price : offer.advanced_price);
  return settings[country][plan] || (country === "mz" ? REGULAR_MT[plan] : "");
}

export function countdownText(expiresAt: string, now: Date): string {
  const seconds = Math.max(0, Math.floor((new Date(expiresAt).getTime() - now.getTime()) / 1000));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, "0")).join(":");
}
