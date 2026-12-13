import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const preparePlacementInterview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("prepare_placement_interview");
    if (error || !data) throw new Error(error?.message ?? "Não foi possível preparar a entrevista.");
    return { ticket: `placement:${data}` };
  });

export const myPlacementInterview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("placement_interviews")
      .select("start_class,wait_c1,summary,finished_at")
      .not("start_class", "is", null)
      .order("finished_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw new Error("Não foi possível consultar a entrevista.");
    return data ? { startClass: data.start_class ?? 1, waitC1: data.wait_c1, summary: data.summary } : null;
  });
