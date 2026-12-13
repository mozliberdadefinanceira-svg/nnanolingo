import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { deliverNotification } from "./notifications.server";

/** Sends pending administrator/partner notices to their phones; each row is claimed once so parallel calls never repeat a push. */
export async function flushAreaNotifications(): Promise<number> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const admin = supabaseAdmin as SupabaseClient<Database>;
  const { data, error } = await admin.from("area_notifications")
    .update({ pushed_at: new Date().toISOString() })
    .is("pushed_at", null)
    .gte("created_at", new Date(Date.now() - 86400000).toISOString())
    .select("id,user_id,title,body,url,dedupe_key");
  if (error || !data?.length) return 0;
  let sent = 0;
  for (const row of data) {
    try {
      const result = await deliverNotification(admin, row.user_id, { kind: "area_event", category: "account", dedupeKey: `area:${row.dedupe_key}`, title: row.title, body: row.body, url: row.url, ttl: 86400, localDay: null }, false);
      if (result.status === "sent") sent += 1;
    } catch (failure) {
      console.error("Area notification push failed", failure instanceof Error ? failure.message : "unknown");
    }
  }
  return sent;
}

/** Never let a notice failure break the action that caused it. */
export async function flushAreaNotificationsQuietly(): Promise<void> {
  try { await flushAreaNotifications(); } catch { /* The 15-minute job retries nothing here: rows are already claimed or still pending. */ }
}
