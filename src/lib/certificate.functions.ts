import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";
import { certificateSchema } from "./certificate";

/** Public verification: the code is the only key, and only what the certificate prints is returned. */
export const verifyCertificate = createServerFn({ method: "GET" })
  .inputValidator((input) => z.object({ code: z.string().trim().min(10).max(40) }).parse(input))
  .handler(async ({ data }) => {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Verificação indisponível.");
    const client = createClient<Database>(url, key, {
      auth: { persistSession: false },
      global: {
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
          headers.set("apikey", key);
          return fetch(input, { ...init, headers });
        },
      },
    });
    const { data: rows, error } = await client.rpc("verify_certificate", { _code: data.code });
    if (error) throw new Error("Verificação indisponível.");
    const found = certificateSchema.safeParse(rows?.[0]);
    return found.success ? found.data : null;
  });
