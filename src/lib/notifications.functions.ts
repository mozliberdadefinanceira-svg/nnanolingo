import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdminRole } from "./admin";
import { paidPlanSchema } from "./plans";

const preferencesSchema = z.object({
  studyReminders: z.boolean(), sales: z.boolean(), account: z.boolean(),
  preferredHour: z.number().int().min(7).max(21),
  timezone: z.enum(["Africa/Maputo", "America/Sao_Paulo"]),
});
const subscriptionSchema = z.object({
  endpoint: z.string().url().max(4096).refine(value => new URL(value).protocol === "https:"),
  p256dh: z.string().min(10).max(512), auth: z.string().min(10).max(512), userAgent: z.string().max(500).default(""),
});

export const getNotificationPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("notification_preferences").select("study_reminders,sales,account,preferred_hour,timezone").eq("user_id", context.userId).maybeSingle();
  if (error) throw new Error("Não foi possível carregar as notificações.");
  const { vapidPublicKey } = await import("./notifications.server");
  let publicKey = "";
  try { publicKey = vapidPublicKey(); } catch { /* Settings remain available when push is not configured. */ }
  return {
    studyReminders: data?.study_reminders ?? true, sales: data?.sales ?? true, account: data?.account ?? true,
    preferredHour: data?.preferred_hour ?? 18, timezone: data?.timezone === "America/Sao_Paulo" ? "America/Sao_Paulo" as const : "Africa/Maputo" as const,
    vapidPublicKey: publicKey,
  };
});

export const subscribePush = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => subscriptionSchema.parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("push_subscriptions").upsert({ user_id: context.userId, endpoint: data.endpoint, p256dh: data.p256dh, auth: data.auth, user_agent: data.userAgent || null, failed_count: 0 }, { onConflict: "endpoint" });
  if (error) throw new Error("Não foi possível guardar este aparelho. Tenta novamente.");
  return { ok: true };
});

export const unsubscribePush = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ endpoint: z.string().url().max(4096) }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("push_subscriptions").delete().eq("user_id", context.userId).eq("endpoint", data.endpoint);
  if (error) throw new Error("Não foi possível desligar este aparelho.");
  return { ok: true };
});

export const updateNotificationPreferences = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => preferencesSchema.parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.from("notification_preferences").upsert({ user_id: context.userId, study_reminders: data.studyReminders, sales: data.sales, account: data.account, preferred_hour: data.preferredHour, timezone: data.timezone, updated_at: new Date().toISOString() });
  if (error) throw new Error("Não foi possível guardar as preferências.");
  return data;
});

export const recordPaymentCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => z.object({ plan: paidPlanSchema }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("record_payment_checkout", { _plan: data.plan });
  if (error) throw new Error("Não foi possível registar o início do pagamento.");
  return { ok: true };
});

export const sendTestNotification = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { notifyAccount } = await import("./notifications.server");
  const result = await notifyAccount(supabaseAdmin, context.userId, "admin_test", `admin_test:${crypto.randomUUID()}`, {}, false, false);
  return { ...result, simulated: result.status === "no-devices" };
});

export const getNotificationStats = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  requireAdminRole(role.data, !!role.error);
  const { data, error } = await context.supabase.rpc("admin_notification_stats");
  if (error) throw new Error("Não foi possível carregar as estatísticas.");
  return z.array(z.object({ kind: z.string(), sent: z.number(), clicked: z.number() })).parse(data);
});
