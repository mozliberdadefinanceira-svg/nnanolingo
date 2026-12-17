import { z } from "zod";
import { COUNTRIES, phoneDigits, validPhone } from "./account";
import { freeTrialAllows, type FreeTrial } from "./free-trial";
import { paidPlanSchema, topicPosition } from "./plans";

export function whatsappNumber(national: string, countryCode: string) {
  const country = COUNTRIES.find(c => c.code === countryCode);
  if (!country || !validPhone(national, country)) return null;
  return `+${phoneDigits(national, country.dial)}`;
}
export const whatsappSchema = z.object({ phone: z.string().regex(/^\+[1-9]\d{7,14}$/).nullable() });
export const manualPaymentSchema = z.object({ userId: z.string().uuid(), plan: paidPlanSchema, amount: z.number().positive().max(99999999).refine(n => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001), commission: z.boolean(), key: z.string().uuid() });
export const grantSchema = z.object({ userId: z.string().uuid(), until: z.string().datetime().nullable(), from: z.number().int().min(0).max(59).nullable(), to: z.number().int().min(0).max(59).nullable() }).refine(v => (v.from === null && v.to === null) || (v.from !== null && v.to !== null && v.to >= v.from), "Escolhe uma faixa válida de aulas.");
export type LessonAccess = { temporaryExpiresAt: string | null; freeFrom: number | null; freeTo: number | null; trial?: FreeTrial | null };
export function grantedLesson(access: LessonAccess | undefined, id: string, now = Date.now()) {
  if (!access || topicPosition(id) < 0) return false;
  if (freeTrialAllows(access.trial, id, now)) return true;
  if (access.temporaryExpiresAt && Date.parse(access.temporaryExpiresAt) > now) return true;
  return access.freeFrom !== null && access.freeTo !== null && topicPosition(id) >= access.freeFrom && topicPosition(id) <= access.freeTo;
}
export const manualSplit = (amount: number, commission: boolean, hasInviter = true) => {
  const partner = commission && hasInviter ? Math.round(amount * 50) / 100 : 0;
  return { partner, platform: Math.round((amount - partner) * 100) / 100 };
};
export const MESSAGE_TEMPLATES = {
  welcome: { label: "Boas-vindas", text: "Olá, {nome}! Sou da equipa NanoLingo. Bem-vindo à tua jornada de inglês. Se precisares de ajuda para começar, estou à disposição para te acompanhar pessoalmente." },
  inactive: { label: "Retomar os estudos", text: "Olá, {nome}! Aqui é a equipa NanoLingo. Sentimos a tua falta nas aulas. Como estás? Se encontraste alguma dificuldade, podemos ajudar-te a retomar no teu ritmo, sem pressão." },
  support: { label: "Suporte VIP", text: "Olá, {nome}! Sou do suporte NanoLingo. Estou disponível para ajudar com o teu acesso, pagamento ou aprendizagem. Diz-me como posso ajudar. Nunca vamos pedir a tua palavra-passe nem códigos de segurança." },
} as const;
export function studentWhatsAppLink(phone: string, message: string) {
  if (!/^\+[1-9]\d{7,14}$/.test(phone)) return null;
  return `https://wa.me/${phone.slice(1)}?text=${encodeURIComponent(message)}`;
}