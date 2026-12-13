// Fills public backend settings at server start from the values baked in at build time,
// so a self-hosted deploy (e.g. Cloudflare) works without setting any variable by hand.
import { CLOUD_PUBLIC } from "./cloud-public";
const env = import.meta.env as unknown as Partial<Record<"VITE_SUPABASE_URL" | "VITE_SUPABASE_PUBLISHABLE_KEY" | "VITE_SUPABASE_PROJECT_ID", string>>;
const fallbacks: Record<string, string | undefined> = {
  SUPABASE_URL: env.VITE_SUPABASE_URL || CLOUD_PUBLIC.backendUrl,
  SUPABASE_PUBLISHABLE_KEY: env.VITE_SUPABASE_PUBLISHABLE_KEY || CLOUD_PUBLIC.publishableKey,
  SUPABASE_PROJECT_ID: env.VITE_SUPABASE_PROJECT_ID || CLOUD_PUBLIC.backendId,
  VITE_SUPABASE_URL: env.VITE_SUPABASE_URL || CLOUD_PUBLIC.backendUrl,
  VITE_SUPABASE_PUBLISHABLE_KEY: env.VITE_SUPABASE_PUBLISHABLE_KEY || CLOUD_PUBLIC.publishableKey,
};
export function applyRuntimeEnv(): void {
const g = globalThis as { process?: { env?: Record<string, string | undefined> } };
g.process ??= {};
g.process.env ??= {};
for (const [k, v] of Object.entries(fallbacks)) if (v && !g.process.env[k]) g.process.env[k] = v;
}
