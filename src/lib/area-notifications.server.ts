import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { deliverNotification } from "./notifications.server";

/** Sends pending administrator/partner notices to their phones; each row is claimed once so parallel calls never repeat a push. */
export async function flushAreaNotifications(client?: SupabaseClient<Database>): Promise<number> {
  const admin = client ?? (await import("@/integrations/supabase/client.server")).supabaseAdmin;
  const { data, error } = await admin.rpc("claim_area_notification_pushes");
  if (error) throw new Error("Não foi possível reservar os avisos.");
  if (!data?.length) return 0;
  let sent = 0;
  for (const row of data) {
    let delivered = false;
    try {
      const result = await deliverNotification(admin, row.user_id, { kind: "area_event", category: "account", dedupeKey: `area:${row.dedupe_key}`, title: row.title, body: row.body, url: row.url, ttl: 86400, localDay: null }, false);
      delivered = (result.status === "sent" && result.delivered > 0) || result.status === "duplicate";
      if (result.status === "sent" && result.delivered > 0) sent += 1;
    } catch (failure) {
      console.error("Area notification push failed", failure instanceof Error ? failure.message : "unknown");
    }
    const { error: saveError } = await admin.from("area_notifications").update({
      pushed_at: delivered ? new Date().toISOString() : null,
      push_claimed_at: null,
      push_retry_at: delivered ? null : new Date(Date.now() + 15 * 60000).toISOString(),
    }).eq("id", row.id).eq("push_claimed_at", row.push_claimed_at!);
    if (saveError) console.error("Area notification claim could not be released");
  }
  return sent;
}

/** Never let a notice failure break the action that caused it. */
export async function flushAreaNotificationsQuietly(): Promise<void> {
  try { await flushAreaNotifications(); } catch { /* The next job retries pending or expired claims without interrupting the learner. */ }
}
