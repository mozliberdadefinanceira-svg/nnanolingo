import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { freeTrialSchema } from "./free-trial";
import { LEVELS } from "./content";
export const activateFreeTrial = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => freeTrialSchema.parse(input)).handler(async ({ context, data }) => {
  if (!LEVELS.some(l => l.n === data.classNumber)) throw new Error("Escolhe uma classe válida.");
  const { error } = await context.supabase.rpc("activate_free_trial", { _class: data.classNumber, _whatsapp: data.whatsapp });
  if (error) throw new Error(error.message.includes("already used") ? "Já utilizaste o teu acesso grátis. Escolhe um plano para continuar." : "Não foi possível ativar. Confirma o WhatsApp e tenta novamente.");
  return { activated: true };
});
export const recordTrialLesson = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => z.object({ topicId: z.string().regex(/^\d{1,2}\.\d{1,2}$/) }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("record_trial_lesson", { _topic: data.topicId });
  if (error) throw new Error("Não foi possível guardar o avanço do acesso grátis.");
  return { saved: true };
});
export const cancelFreeTrial = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => z.object({ userId: z.string().uuid(), reason: z.string().trim().min(3).max(1000) }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("cancel_free_trial", { _user: data.userId, _reason: data.reason });
  if (error) throw new Error("Não foi possível cancelar o acesso grátis.");
  return { saved: true };
});
