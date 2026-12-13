import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const areaSchema = z.object({ area: z.enum(["admin", "partner"]) });

/** Unseen count plus the latest notices of one area; rows are owner-scoped by the database. */
export const getAreaInbox = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => areaSchema.parse(input)).handler(async ({ context, data }) => {
  const observedAt = new Date().toISOString();
  const [count, list] = await Promise.all([
    context.supabase.from("area_notifications").select("id", { count: "exact", head: true }).eq("user_id", context.userId).eq("area", data.area).is("read_at", null),
    context.supabase.from("area_notifications").select("id,kind,title,body,url,created_at,read_at").eq("user_id", context.userId).eq("area", data.area).order("created_at", { ascending: false }).limit(30),
  ]);
  if (count.error || list.error) throw new Error("Não foi possível carregar as notificações.");
  return { observedAt, unread: count.count ?? 0, items: (list.data ?? []).map(row => ({ id: row.id, kind: row.kind, title: row.title, body: row.body, url: row.url, createdAt: row.created_at, unread: row.read_at === null })) };
});

export const markAreaRead = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input: unknown) => areaSchema.extend({ through: z.iso.datetime() }).parse(input)).handler(async ({ context, data }) => {
  const { error } = await context.supabase.rpc("mark_area_notifications_seen", { _area: data.area, _through: data.through });
  if (error) throw new Error("Não foi possível marcar as notificações como vistas.");
  return { ok: true };
});

/** Any signed-in action may wake the delivery of pending notices; it reveals nothing to the caller. */
export const pingAreaNotifications = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async () => {
  const { flushAreaNotificationsQuietly } = await import("./area-notifications.server");
  await flushAreaNotificationsQuietly();
  return { ok: true };
});
