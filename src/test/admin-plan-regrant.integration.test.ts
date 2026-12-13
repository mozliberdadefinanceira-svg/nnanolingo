import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CLOUD_PUBLIC } from "@/lib/cloud-public";
import type { Database } from "@/integrations/supabase/types";
const file = process.env["AREA_INBOX_TEST_SESSION"], subject = process.env["AREA_INBOX_TEST_SUBJECT"];
describe.skipIf(!file || !subject)("reativação administrativa sem duplicar benefícios", () => {
  function owner() {
    const session = z.object({ access_token: z.string() }).parse(JSON.parse(readFileSync(file!, "utf8")));
    return createClient<Database>(CLOUD_PUBLIC.backendUrl, CLOUD_PUBLIC.publishableKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: crypto.randomUUID() }, global: { headers: { Authorization: `Bearer ${session.access_token}` } } });
  }
  it("reativa a mesma atribuição sem acrescentar meses nem Lilas", async () => {
    const client = owner();
    const before = await client.from("plan_entitlements").select("payment_request_id,expires_at,lilas_granted,lilas_remaining").eq("user_id", subject!).is("revoked_at", null);
    const walletBefore = await client.from("lilas_wallets").select("balance").eq("user_id", subject!).single();
    expect(before.error).toBeNull(); expect(before.data).toHaveLength(1);
    const first = await client.rpc("admin_assign_paid_plan", { _user: subject!, _plan: "advanced", _key: crypto.randomUUID() });
    expect(first.error).toBeNull(); expect(first.data).toBe(before.data?.[0]?.payment_request_id);
    const again = await client.rpc("admin_assign_paid_plan", { _user: subject!, _plan: "advanced", _key: crypto.randomUUID() });
    expect(again.error).toBeNull(); expect(again.data).toBe(first.data);
    const access = await client.from("student_access").select("plan,full_access,plan_expires_at").eq("user_id", subject!).single();
    expect(access.data).toEqual({ plan: "advanced", full_access: true, plan_expires_at: before.data?.[0]?.expires_at });
    const after = await client.from("plan_entitlements").select("payment_request_id,expires_at,lilas_granted,lilas_remaining").eq("user_id", subject!).is("revoked_at", null);
    const walletAfter = await client.from("lilas_wallets").select("balance").eq("user_id", subject!).single();
    expect(after.data).toEqual(before.data); expect(walletAfter.data).toEqual(walletBefore.data);
  });
  it("uma chamada sem sessão não atribui planos", async () => {
    const client = createClient<Database>(CLOUD_PUBLIC.backendUrl, CLOUD_PUBLIC.publishableKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: crypto.randomUUID() } });
    const result = await client.rpc("admin_assign_paid_plan", { _user: subject!, _plan: "advanced", _key: crypto.randomUUID() });
    expect(result.error?.code).toBe("42501"); expect(result.data).toBeNull();
  });
});
