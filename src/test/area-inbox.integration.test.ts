// Run explicitly with AREA_INBOX_TEST_SESSION pointing to a temporary approved test session.
// This suite only reads that account and exercises its owner-bound read-state RPC.
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { CLOUD_PUBLIC } from "@/lib/cloud-public";
import type { Database } from "@/integrations/supabase/types";
const file = process.env["AREA_INBOX_TEST_SESSION"];
const subject = process.env["AREA_INBOX_TEST_SUBJECT"];
describe.skipIf(!file || !subject)("avisos privados no Lovable Cloud", () => {
  function clients() {
    const session = z.object({ access_token: z.string(), user_id: z.string() }).parse(JSON.parse(readFileSync(file!, "utf8")));
    const owner = createClient<Database>(CLOUD_PUBLIC.backendUrl, CLOUD_PUBLIC.publishableKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: crypto.randomUUID() }, global: { headers: { Authorization: `Bearer ${session.access_token}` } } });
    const anon = createClient<Database>(CLOUD_PUBLIC.backendUrl, CLOUD_PUBLIC.publishableKey, { auth: { persistSession: false, autoRefreshToken: false, storageKey: crypto.randomUUID() } });
    return { owner, anon, userId: session.user_id };
  }
  it("cada destinatário lê somente os seus avisos", async () => {
    const { owner, userId } = clients();
    const result = await owner.from("area_notifications").select("user_id").limit(100);
    expect(result.error).toBeNull();
    expect(result.data?.length).toBeGreaterThan(0);
    expect(result.data?.every(row => row.user_id === userId)).toBe(true);
  });
  it("visitantes sem conta não podem ler mensagens privadas", async () => {
    const { anon } = clients();
    const result = await anon.from("area_notifications").select("id").limit(1);
    expect(result.error).toBeNull();
    expect(result.data).toEqual([]);
  });
  it("uma vista antiga não apaga mensagens posteriores", async () => {
    const { owner } = clients();
    const before = await owner.from("area_notifications").select("id,read_at").is("read_at", null);
    expect(before.error).toBeNull();
    expect(before.data?.length).toBeGreaterThan(0);
    const marked = await owner.rpc("mark_area_notifications_seen", { _area: "admin", _through: "1970-01-01T00:00:00Z" });
    expect(marked.error).toBeNull();
    const after = await owner.from("area_notifications").select("id,read_at").is("read_at", null);
    expect(after.data).toEqual(before.data);
  });
  it("nova conta, exame, passagem, ranking e destaque têm avisos únicos", async () => {
    const { owner } = clients();
    const result = await owner.from("area_notifications").select("kind,dedupe_key").like("dedupe_key", `%${subject}%`);
    expect(result.error).toBeNull();
    for (const kind of ["signup", "exam_finished", "level_up", "rank_first", "fast_learner"]) expect(result.data?.filter(row => row.kind === kind)).toHaveLength(1);
    expect(new Set(result.data?.map(row => row.dedupe_key)).size).toBe(result.data?.length);
  });
});
