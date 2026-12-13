import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const clickSchema = z.object({ logId: z.string().uuid(), signature: z.string().regex(/^[a-f0-9]{64}$/) });

export const Route = createFileRoute("/api/public/push/clicked")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const input = clickSchema.safeParse(await request.json().catch(() => null));
        if (!input.success) return Response.json({ ok: false }, { status: 400 });
        const secret = process.env["VAPID_PRIVATE_KEY"];
        if (!secret) return Response.json({ ok: false }, { status: 503 });
        const { createHmac, timingSafeEqual } = await import("node:crypto");
        const expected = createHmac("sha256", secret).update(input.data.logId).digest("hex");
        if (!timingSafeEqual(Buffer.from(input.data.signature, "hex"), Buffer.from(expected, "hex"))) return Response.json({ ok: false }, { status: 401 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin.from("notification_log").update({ clicked_at: new Date().toISOString() }).eq("id", input.data.logId).is("clicked_at", null);
        if (error) return Response.json({ ok: false }, { status: 500 });
        return Response.json({ ok: true });
      },
    },
  },
});
