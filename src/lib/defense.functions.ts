import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
export const prepareDefense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) =>
    z.object({ level: z.union([z.literal(1), z.literal(12), z.literal(16)]).default(1) }).default({ level: 1 }).parse(input),
  )
  .handler(async ({ context, data: input }) => {
    const { data, error } = await context.supabase.rpc("prepare_oral_defense", { _level: input.level });
    if (error || !data) throw new Error(error?.message ?? "Não foi possível começar a defesa");
    return { ticket: data };
  });
export const defenseResults = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase.rpc("my_defense_results");
    if (error) throw new Error("Não foi possível consultar a defesa");
    return data ?? [];
  });
