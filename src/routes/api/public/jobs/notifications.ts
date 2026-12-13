import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";

export const Route = createFileRoute("/api/public/jobs/notifications")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;
        const body = z.object({ kind: z.literal("notifications") }).safeParse(await request.json().catch(() => null));
        if (!body.success) return Response.json({ ok: false }, { status: 400 });
        const { runNotificationScheduler } = await import("@/lib/notifications.server");
        const result = await runNotificationScheduler();
        // Backup delivery for administrator/partner notices that no app action has pushed yet.
        const { flushAreaNotificationsQuietly } = await import("@/lib/area-notifications.server");
        await flushAreaNotificationsQuietly();
        return Response.json({ ok: true, ...result });
      },
    },
  },
});
