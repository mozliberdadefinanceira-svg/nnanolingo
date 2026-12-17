import { z } from "zod";
import { LEVELS } from "./content";

export type Plan = "free" | "basic" | "advanced" | "premium";
export type PaidPlan = Exclude<Plan, "free">;
/** Every paid plan opens the whole course; they differ in duration and included Lilas. */
export const PAID_PLANS = ["basic", "advanced", "premium"] as const satisfies readonly PaidPlan[];
export const paidPlanSchema = z.enum(PAID_PLANS);
export const PLAN_LABEL: Record<Plan, string> = { free: "Grátis", basic: "Básico", advanced: "Avançado", premium: "Prémio" };
/** Existing learners keep the original tasting; a welcome choice personalizes it. */
export const BASIC_FROM = "1.5", ADVANCED_FROM = "4.3";
export const LEARNING_STARTS = {
  zero: { topicId: "1.1", paidFrom: "1.2", tasting: "A primeira aula da classe escolhida é grátis." },
  pouco: { topicId: "1.1", paidFrom: "1.2", tasting: "A primeira aula da classe escolhida é grátis." },
  basico: { topicId: "2.1", paidFrom: "2.2", tasting: "A lição 2.1 é grátis." },
  conversa: { topicId: "4.1", paidFrom: "4.2", tasting: "A lição 4.1 é grátis." },
} as const;
export type LearningLevel = keyof typeof LEARNING_STARTS;
const order = LEVELS.flatMap(l => l.topics.map(t => t.id));
export const topicPosition = (id: string) => order.indexOf(id);
/** A placed learner ("c<N>") starts at the first theme of Class N; welcome choices keep their original starts. */
export const startTopicId = (level?: string) => {
  const placed = /^c(\d{1,2})$/.exec(level ?? "");
  if (placed) return LEVELS.find((l) => l.n === Number(placed[1]))?.topics[0]?.id ?? "1.1";
  return LEARNING_STARTS[level as LearningLevel]?.topicId ?? "1.1";
};
export const startLevelNumber = (level?: string) => Number(startTopicId(level).split(".")[0]);
export const tastingText = (_level?: string) => "A primeira aula da classe escolhida é grátis.";
export function requiredPlan(topicId: string, level?: string): Plan {
  return topicId === startTopicId(level) ? "free" : "basic";
}
export const asPlan = (v: unknown): Plan => (v === "basic" || v === "advanced" || v === "premium" ? v : "free");
export const planAllows = (plan: Plan, topicId: string, level?: string) => topicPosition(topicId) >= 0 && (plan !== "free" || requiredPlan(topicId, level) === "free");
/** Renewals and plan changes are new payments at the administrator's current prices. */
export const purchasablePlans = (_plan: Plan): PaidPlan[] => [...PAID_PLANS];
export const PLAN_BENEFITS = { basic: { months: 3, lilas: 10 }, advanced: { months: 6, lilas: 30 }, premium: { months: 12, lilas: 80 } } as const;
/** "3 meses e 10 Lilas": one wording for every screen that states what a plan gives. */
export const planBenefitText = (plan: PaidPlan) => `${PLAN_BENEFITS[plan].months === 12 ? "1 ano" : `${PLAN_BENEFITS[plan].months} meses`} e ${PLAN_BENEFITS[plan].lilas} Lilas`;
export const PROMOTIONAL_NOTICE = "🔥 Preços promocionais por tempo limitado — Os preços podem subir a qualquer momento. O valor que você paga hoje fica garantido até o fim do seu plano. Na renovação, valem os preços em vigor.";
export const ADVANCED_NOTICE = "⭐ Mais vantajoso: pague hoje e fique 6 meses protegido de qualquer aumento. No plano de 3 meses, ao renovar, você pode já encontrar preços mais altos.";

export const METHODS = { mpesa: "M-Pesa", emola: "e-Mola", bank: "Transferência bancária", pix: "Pix" } as const;
export type Method = keyof typeof METHODS;
export const methodsFor = (country: "MZ" | "BR"): Method[] => country === "BR" ? ["pix"] : ["mpesa", "emola", "bank"];

export const paymentRequestSchema = z.object({
  plan: paidPlanSchema, country: z.enum(["MZ", "BR"]), method: z.enum(["mpesa", "emola", "bank", "pix"]),
  reference: z.string().trim().max(200).default(""), proofPath: z.string().trim().max(300).default(""),
}).refine(r => methodsFor(r.country).includes(r.method), "Método inválido para o país.")
  .refine(r => r.reference.length > 0 || r.proofPath.length > 0, "Indica o número da transação ou anexa o comprovativo.");
export const REJECTION_REASONS = ["Comprovativo falso ou adulterado", "Comprovativo duplicado ou já utilizado", "Valor pago divergente do plano", "Dados do pagamento ou do titular divergentes", "Comprovativo ilegível ou incompleto"] as const;
export const SUPPORT_WHATSAPP = "258841291074";
export function paymentSupportLink(id: string, reason: string) {
  const message = `Olá, suporte NanoLingo. O meu pagamento foi recusado pelo administrador. Pedido: ${id}. Motivo: ${reason}. Podem ajudar-me a resolver?`;
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
export function pendingSupportLink(id: string) {
  const message = `Olá, suporte NanoLingo. Enviei o comprovativo do meu pagamento e está à espera de aprovação. Pedido: ${id}. Podem verificar, por favor?`;
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`;
}
export const reviewSchema = z.object({ id: z.string().uuid(), approve: z.boolean(), reason: z.string().trim().max(1000).default("") })
  .refine(r => r.approve || r.reason.length >= 3, "Escreve o motivo da rejeição.");
export const setPlanSchema = z.object({ userId: z.string().uuid(), plan: z.enum(["free", ...PAID_PLANS]) });
/** Admin uploads use UUID filenames; rejecting traversal keeps signed URLs inside that flat image set. */
export const paymentImagePathSchema = z.string().trim().min(1).max(300).regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*\.[a-zA-Z0-9]{1,10}$/, "Imagem inválida.");

/** Paid duration is chosen by plan; a renewal adds a fresh paid term. */
export const PLAN_MONTHS = 3;
export function planExpiry(from: Date, plan: PaidPlan = "basic") { const d = new Date(from); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + PLAN_BENEFITS[plan].months); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return d; }
export function daysLeft(expiresAt: string | null, now: Date) {
  if (!expiresAt) return null;
  return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now.getTime()) / 86_400_000));
}

/** Shows the start of a Pix copy-and-paste code and masks the rest. */
export function maskPixCode(code: string, visible = 18) {
  const c = code.trim();
  return c.length <= visible ? c : `${c.slice(0, visible)}••••••••`;
}
/** Checkout country follows the chosen method: Pix is paid in Brazil, mobile money in Mozambique. */
export const countryForMethod = (m: Method): "MZ" | "BR" => (m === "pix" ? "BR" : "MZ");
