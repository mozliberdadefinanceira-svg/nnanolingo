import { createHmac } from "node:crypto";
import { p256 } from "@noble/curves/nist.js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { accountNotification, localParts, scheduledNotifications, type NotificationCandidate, type NotificationDraft, type NotificationKind } from "./notifications";
import type { Progress } from "./progress";

type Admin = SupabaseClient<Database>;
type DeliveryResult = { status: "sent" | "duplicate" | "disabled" | "no-devices" | "failed"; delivered: number; devices: number };

function privateKey(): string {
  const value = process.env["VAPID_PRIVATE_KEY"];
  if (!value) throw new Error("Web Push ainda não está configurado.");
  return value;
}

export function vapidPublicKey(): string {
  const bytes = Buffer.from(privateKey(), "base64url");
  if (bytes.length !== 32) throw new Error("A chave Web Push não tem o formato esperado.");
  return Buffer.from(p256.getPublicKey(bytes, false)).toString("base64url");
}

async function sender() {
  const webpush = (await import("web-push")).default;
  webpush.setVapidDetails(process.env["VAPID_SUBJECT"] || "mailto:mozliberdadefinanceira@gmail.com", vapidPublicKey(), privateKey());
  return webpush;
}

async function preferences(admin: Admin, userId: string) {
  const { data } = await admin.from("notification_preferences").select("study_reminders,sales,account").eq("user_id", userId).maybeSingle();
  return data ?? { study_reminders: true, sales: true, account: true };
}

export async function deliverNotification(admin: Admin, userId: string, item: NotificationDraft, respectPreference = true): Promise<DeliveryResult> {
  if (respectPreference) {
    const preference = await preferences(admin, userId);
    if ((item.category === "study" && !preference.study_reminders) || (item.category === "sales" && !preference.sales) || (item.category === "account" && !preference.account)) return { status: "disabled", delivered: 0, devices: 0 };
  }
  const { data: devices, error: deviceError } = await admin.from("push_subscriptions").select("id,endpoint,p256dh,auth,failed_count").eq("user_id", userId).order("created_at", { ascending: true }).limit(50);
  if (deviceError) throw new Error("Não foi possível consultar os aparelhos.");
  if (!devices?.length) return { status: "no-devices", delivered: 0, devices: 0 };

  const webpush = await sender();
  const { data: log, error: logError } = await admin.from("notification_log").insert({ user_id: userId, kind: item.kind, category: item.category, dedupe_key: item.dedupeKey, title: item.title, body: item.body, url: item.url, local_day: item.localDay }).select("id").maybeSingle();
  if (logError?.code === "23505") return { status: "duplicate", delivered: 0, devices: devices.length };
  if (logError || !log) throw new Error("Não foi possível registar a notificação.");

  const signature = createHmac("sha256", privateKey()).update(log.id).digest("hex");
  const payload = JSON.stringify({ title: item.title, body: item.body, url: item.url, logId: log.id, signature, kind: item.kind, category: item.category });
  let delivered = 0;
  for (const device of devices) {
    try {
      await webpush.sendNotification({ endpoint: device.endpoint, keys: { p256dh: device.p256dh, auth: device.auth } }, payload, { TTL: Math.max(1, Math.floor(item.ttl)) });
      delivered += 1;
      await admin.from("push_subscriptions").update({ last_success_at: new Date().toISOString(), failed_count: 0 }).eq("id", device.id);
    } catch (error) {
      const status = typeof error === "object" && error && "statusCode" in error ? Number(error.statusCode) : 0;
      if (status === 404 || status === 410) {
        await admin.from("push_subscriptions").delete().eq("id", device.id);
      } else {
        await admin.from("push_subscriptions").update({ failed_count: device.failed_count + 1 }).eq("id", device.id);
        await admin.from("push_subscriptions").delete().eq("id", device.id).gte("failed_count", 5);
      }
    }
  }
  if (!delivered) {
    // A failed transport is not a delivered message: release deduplication for the next scheduled attempt.
    const { error: cleanupError } = await admin.from("notification_log").delete().eq("id", log.id);
    if (cleanupError) throw new Error("Não foi possível preparar uma nova tentativa do aviso.");
  }
  return { status: delivered ? "sent" : "failed", delivered, devices: devices.length };
}

async function person(admin: Admin, userId: string): Promise<NotificationCandidate> {
  const [{ data: profile }, { data: preference }] = await Promise.all([
    admin.from("profiles").select("name,country,created_at").eq("id", userId).single(),
    admin.from("notification_preferences").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (!profile) throw new Error("Aluno não encontrado.");
  return {
    userId, name: profile.name, country: profile.country, createdAt: profile.created_at,
    timezone: preference?.timezone ?? (profile.country === "BR" ? "America/Sao_Paulo" : "Africa/Maputo"),
    preferredHour: preference?.preferred_hour ?? 18,
    studyReminders: preference?.study_reminders ?? true, sales: preference?.sales ?? true, account: preference?.account ?? true,
    lastActivityAt: null, progressUpdatedAt: null,
    progress: { locale: profile.country === "BR" ? "br" : "mz", xp: 0, streakDays: 0, lastDay: null, words: {}, topicsDone: [], examsPassed: [] },
    paidPlan: "free", planExpiresAt: null, trial: null, launchOfferExpiresAt: null, paymentCheckoutAt: null, latestPaymentAt: null, recentLogs: [],
  };
}

export async function notifyAccount(admin: Admin, userId: string, kind: NotificationKind, dedupeKey: string, variables: Record<string, string | number> = {}, internal = false, respectPreference = true) {
  const candidate = await person(admin, userId);
  const item = accountNotification(candidate, kind, dedupeKey, variables);
  if (internal) {
    const { data: existing } = await admin.from("notification_log").select("id").eq("user_id", userId).eq("dedupe_key", dedupeKey).maybeSingle();
    if (!existing) await admin.from("lilas_notifications").insert({ user_id: userId, message: item.body });
  }
  return deliverNotification(admin, userId, item, respectPreference);
}

/** Called after the existing payment transaction commits; commissions keep their current rules. */
export async function notifyPlanPayment(admin: Admin, input: { paymentId: string; userId: string; plan: "basic" | "advanced"; approved: boolean; reason?: string }) {
  const plan = input.plan === "advanced" ? "Avançado" : "Básico";
  const lilas = input.plan === "advanced" ? 30 : 10;
  const result = await notifyAccount(admin, input.userId, input.approved ? "payment_approved" : "payment_rejected", `${input.approved ? "payment_approved" : "payment_rejected"}:${input.paymentId}`, input.approved ? { plano: plan, lilas } : { motivo: input.reason || "Consulta o pedido" });
  if (!input.approved) return result;
  const { data: commission } = await admin.from("partner_commissions").select("partner_id,status").eq("payment_request_id", input.paymentId).maybeSingle();
  if (commission && (commission.status === "pending" || commission.status === "available")) {
    const kind = commission.status === "pending" ? "referral_pending" : "referral_available";
    await notifyAccount(admin, commission.partner_id, kind, `${kind}:${input.paymentId}`, {}, true);
  }
  return result;
}

export async function notifyPaymentById(admin: Admin, paymentId: string) {
  const { data: payment, error } = await admin.from("payment_requests").select("id,user_id,plan,status,ai_approved_at,rejection_reason").eq("id", paymentId).single();
  if (error || !payment || (payment.plan !== "basic" && payment.plan !== "advanced")) return;
  const approved = payment.status === "approved" || (!!payment.ai_approved_at && payment.status === "pending");
  if (!approved && payment.status !== "rejected") return;
  await notifyPlanPayment(admin, { paymentId: payment.id, userId: payment.user_id, plan: payment.plan, approved, ...(approved ? {} : { reason: payment.rejection_reason || "Consulta o pedido" }) });
}

async function subscribedUserIds(admin: Admin): Promise<string[]> {
  const ids = new Set<string>();
  for (let from = 0; from < 10000; from += 1000) {
    const { data, error } = await admin.from("push_subscriptions").select("user_id").order("created_at", { ascending: true }).range(from, from + 999);
    if (error) throw new Error("Não foi possível consultar as inscrições.");
    for (const row of data ?? []) ids.add(row.user_id);
    if (!data || data.length < 1000) break;
  }
  return [...ids];
}

function readProgress(value: unknown, country: string): Progress {
  const data = value && typeof value === "object" ? value as Partial<Progress> : {};
  const { words, topicsDone, examsPassed, ...rest } = data;
  return {
    locale: country === "BR" ? "br" : "mz", xp: 0, streakDays: 0, lastDay: null, ...rest,
    words: words && typeof words === "object" ? words : {}, topicsDone: Array.isArray(topicsDone) ? topicsDone.filter((id): id is string => typeof id === "string") : [], examsPassed: Array.isArray(examsPassed) ? examsPassed.filter((id): id is number => typeof id === "number") : [],
  };
}

export async function runNotificationScheduler(now = new Date()) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const admin = supabaseAdmin as Admin;
  const ids = await subscribedUserIds(admin);
  const summary = { candidates: ids.length, sent: 0, skipped: 0, errors: 0 };
  if (!ids.length) return summary;
  const [profiles, prefs, activity, progressRows, trials, offers, access, events, payments, logs] = await Promise.all([
    admin.from("profiles").select("id,name,country,created_at").in("id", ids),
    admin.from("notification_preferences").select("*").in("user_id", ids),
    admin.from("student_activity").select("user_id,last_access_at").in("user_id", ids),
    admin.from("user_progress").select("user_id,data,updated_at").in("user_id", ids),
    admin.from("student_free_trials").select("user_id,started_at,expires_at,last_progress_at,revoked_at").in("user_id", ids),
    admin.from("launch_offers").select("user_id,expires_at").in("user_id", ids),
    admin.from("student_access").select("user_id,plan,plan_expires_at").in("user_id", ids),
    admin.from("notification_events").select("user_id,created_at").eq("kind", "payment_checkout").in("user_id", ids),
    admin.from("payment_requests").select("user_id,created_at").in("user_id", ids).order("created_at", { ascending: false }).limit(1000),
    admin.from("notification_log").select("user_id,kind,dedupe_key,sent_at").in("user_id", ids).gte("sent_at", new Date(now.getTime() - 45 * 86400000).toISOString()).order("sent_at", { ascending: false }).limit(1000),
  ]);
  for (const result of [profiles, prefs, activity, progressRows, trials, offers, access, events, payments, logs]) if (result.error) throw new Error("Não foi possível preparar os lembretes.");

  for (const profile of profiles.data ?? []) {
    try {
      const preference = prefs.data?.find(row => row.user_id === profile.id);
      const progressRow = progressRows.data?.find(row => row.user_id === profile.id);
      const trial = trials.data?.find(row => row.user_id === profile.id) ?? null;
      const accessRow = access.data?.find(row => row.user_id === profile.id);
      const activePaid = !!accessRow && (accessRow.plan === "basic" || accessRow.plan === "advanced") && (!accessRow.plan_expires_at || Date.parse(accessRow.plan_expires_at) > now.getTime());
      const candidate: NotificationCandidate = {
        userId: profile.id, name: profile.name, country: profile.country, createdAt: profile.created_at,
        timezone: preference?.timezone ?? (profile.country === "BR" ? "America/Sao_Paulo" : "Africa/Maputo"), preferredHour: preference?.preferred_hour ?? 18,
        studyReminders: preference?.study_reminders ?? true, sales: preference?.sales ?? true, account: preference?.account ?? true,
        lastActivityAt: activity.data?.find(row => row.user_id === profile.id)?.last_access_at ?? null,
        progressUpdatedAt: progressRow?.updated_at ?? null, progress: readProgress(progressRow?.data, profile.country),
        paidPlan: activePaid ? accessRow.plan as "basic" | "advanced" : "free", planExpiresAt: accessRow?.plan_expires_at ?? null,
        trial, launchOfferExpiresAt: offers.data?.find(row => row.user_id === profile.id)?.expires_at ?? null,
        paymentCheckoutAt: events.data?.find(row => row.user_id === profile.id)?.created_at ?? null,
        latestPaymentAt: payments.data?.find(row => row.user_id === profile.id)?.created_at ?? null,
        recentLogs: (logs.data ?? []).filter(row => row.user_id === profile.id).map(row => ({ kind: row.kind, dedupeKey: row.dedupe_key, sentAt: row.sent_at })),
      };
      const items = scheduledNotifications(candidate, now);
      if (!items.length) { summary.skipped += 1; continue; }
      for (const item of items) {
        const result = await deliverNotification(admin, profile.id, item);
        if (result.status === "sent") summary.sent += 1;
      }
    } catch (error) {
      summary.errors += 1;
      console.error("Notification scheduling failed", error instanceof Error ? error.message : "unknown");
    }
  }
  return summary;
}

export function localDayFor(userTimezone: string, now = new Date()): string { return localParts(now, userTimezone).day; }
