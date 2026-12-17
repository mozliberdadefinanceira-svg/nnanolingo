import { z } from "zod";

const text = z.string().trim().max(300).default("");
const price = z.string().trim().max(20).regex(/^(\d+([.,]\d{1,2})?)?$/, "Preço inválido").default("");
const wallet = z.object({ number: text, holder: text, icon: text }).default({ number: "", holder: "", icon: "" });

export const paymentSettingsSchema = z.object({
  mz: z.object({
    basic: price, advanced: price, premium: price,
    mpesa: wallet, emola: wallet,
    bank: z.object({ bank: text, account: text, nib: text, holder: text }).default({ bank: "", account: "", nib: "", holder: "" }),
  }).default({} as never),
  br: z.object({
    basic: price, advanced: price, premium: price,
    pixBasic: z.string().trim().max(1000).default(""), pixAdvanced: z.string().trim().max(1000).default(""), pixPremium: z.string().trim().max(1000).default(""),
    qrBasic: text, qrAdvanced: text, qrPremium: text, holder: text,
  }).default({} as never),
});
export type PaymentSettings = z.infer<typeof paymentSettingsSchema>;
export const emptyPaymentSettings = (): PaymentSettings => paymentSettingsSchema.parse({ mz: {}, br: {} });
export const readPaymentSettings = (raw: unknown): PaymentSettings => {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const r = paymentSettingsSchema.safeParse({ mz: o["mz"] ?? {}, br: o["br"] ?? {} });
  return r.success ? r.data : emptyPaymentSettings();
};

type Paid = "basic" | "advanced" | "premium";
/** Each plan has its own Pix code and QR image, because a Pix code carries its amount. */
export const pixCodeFor = (s: PaymentSettings, plan: Paid) => (plan === "basic" ? s.br.pixBasic : plan === "advanced" ? s.br.pixAdvanced : s.br.pixPremium);
export const pixQrFor = (s: PaymentSettings, plan: Paid) => (plan === "basic" ? s.br.qrBasic : plan === "advanced" ? s.br.qrAdvanced : s.br.qrPremium);

/** Only owner-registered destinations can receive a payment. */
export function paymentDestinationReady(s: PaymentSettings, method: "mpesa" | "emola" | "bank" | "pix", plan: Paid) {
  if (method === "bank") return !!(s.mz.bank.holder && s.mz.bank.bank && (s.mz.bank.account || s.mz.bank.nib));
  if (method === "pix") return !!(s.br.holder && pixCodeFor(s, plan));
  return !!(s.mz[method].number && s.mz[method].holder);
}
