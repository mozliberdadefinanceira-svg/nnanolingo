import { z } from "zod";
export const FREE_TRIAL_MESSAGE = "🎁 O seu acesso grátis está quase pronto! Deixe o seu WhatsApp para receber dicas, apoio e acompanhamento da nossa equipa durante os seus 5 dias grátis. Assim aproveita ao máximo e não fica sozinho na sua aprendizagem. 💪 Use um número de WhatsApp válido: se não conseguirmos falar consigo, o acesso grátis pode ser cancelado.";
export const freeTrialSchema = z.object({ classNumber: z.number().int().min(1).max(24), whatsapp: z.string().regex(/^\+[1-9]\d{7,14}$/, "Confirma um número de WhatsApp válido.") });
export type FreeTrial = { class_number: number; expires_at: string; last_progress_at: string; revoked_at: string | null; revocation_reason: string };
export const freeTrialActive = (trial: FreeTrial | null | undefined, now = Date.now()) => !!trial && !trial.revoked_at && Date.parse(trial.expires_at) > now && Date.parse(trial.last_progress_at) + 2 * 86400000 > now;
export const freeTrialAllows = (trial: FreeTrial | null | undefined, id: string, now = Date.now()) => freeTrialActive(trial, now) && Number(id.split(".")[0]) === trial?.class_number;
export const trialResultSchema = z.object({ class_number: z.number(), expires_at: z.string(), last_progress_at: z.string(), revoked_at: z.string().nullable(), revocation_reason: z.string() });
