import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminRole } from "./admin";
import { grantSchema, manualPaymentSchema, whatsappSchema } from "./student-controls";
import { trialResultSchema } from "./free-trial";
import { asPlan } from "./plans";

export const getMyContact = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("profiles").select("country, whatsapp").eq("id", context.userId).single();
  if (error) throw new Error("Não foi possível carregar o teu contacto.");
  return data;
});
export const saveWhatsApp = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => whatsappSchema.parse(i)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("save_my_whatsapp", data.phone === null ? {} : { _phone: data.phone });
  if (error) throw new Error("Não foi possível guardar o WhatsApp. Tenta novamente.");
  return { saved: true };
});
export const getLessonAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [row, paid, role, trial] = await Promise.all([
    context.supabase.from("student_access").select("temporary_expires_at, free_from, free_to").eq("user_id", context.userId).maybeSingle(),
    context.supabase.rpc("my_paid_plan"),
    // The same owner-readable role row used by administration, inside the one shared access query.
    context.supabase.from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle(),
    context.supabase.rpc("my_free_trial"),
  ]);
  if (row.error || paid.error || role.error || trial.error) throw new Error("Não foi possível verificar o acesso às aulas.");
  const freeTrial = trialResultSchema.safeParse(trial.data);
  const trialValue = freeTrial.success ? freeTrial.data : null;
  if (role.data?.role === "admin") return { temporaryExpiresAt: null, freeFrom: 0, freeTo: 9999, paidPlan: asPlan("advanced"), isAdmin: true, trial: null };
  return { temporaryExpiresAt: row.data?.temporary_expires_at ?? null, freeFrom: row.data?.free_from ?? null, freeTo: row.data?.free_to ?? null, paidPlan: asPlan(paid.data), isAdmin: false, trial: trialValue };
});
export const recordManualPayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => manualPaymentSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { data: id, error } = await context.supabase.rpc("admin_manual_payment", { _user: data.userId, _plan: data.plan, _amount: data.amount, _commission: data.commission, _key: data.key });
  if (error) throw new Error("Não foi possível registar o pagamento. Confirma o valor e tenta novamente.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { notifyPaymentById } = await import("./notifications.server");
  await notifyPaymentById(supabaseAdmin, id).catch(notificationError => console.error("Payment push failed", notificationError instanceof Error ? notificationError.message : "unknown"));
  return { id };
});
export const grantStudentAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => grantSchema.parse(i)).handler(async ({ context, data }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { error } = await context.supabase.rpc("admin_grant_access", { _user: data.userId, ...(data.until === null ? {} : { _until: data.until }), ...(data.from === null ? {} : { _from: data.from }), ...(data.to === null ? {} : { _to: data.to }) });
  if (error) throw new Error("Não foi possível guardar o acesso. Verifica as datas e a faixa de aulas.");
  return { saved: true };
});