import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const deliver = vi.hoisted(() => vi.fn());
vi.mock("@/lib/notifications.server", () => ({ deliverNotification: deliver }));
import { flushAreaNotifications } from "@/lib/area-notifications.server";
import { unreadLabel } from "@/lib/area-notifications";
vi.mock("@/lib/area-notifications.functions", () => ({ getAreaInbox: vi.fn() }));

function fixture() {
  let claimed = false;
  const updates: Record<string, unknown>[] = [];
  const eq = vi.fn().mockReturnThis();
  const query = { eq, then: (resolve: (v: { error: null }) => void) => Promise.resolve(resolve({ error: null })) };
  const client = {
    rpc: vi.fn(async () => {
      if (claimed) return { data: [], error: null };
      claimed = true;
      return { data: [{ id: "notice", user_id: "admin", title: "Nova conta criada", body: "Aluno criou conta", url: "/administracao", dedupe_key: "signup:student", push_claimed_at: "2026-12-13T10:00:00Z" }], error: null };
    }),
    from: vi.fn(() => ({ update: (value: Record<string, unknown>) => { updates.push(value); return query; } })),
  };
  return { client: client as unknown as SupabaseClient<Database>, updates, eq };
}
beforeEach(() => deliver.mockReset());
describe("avisos de administrador e parceiros", () => {
  it.each([1, 2, 3, 100])( "mostra o número exato de %i avisos", (count) => expect(unreadLabel(count)).toBe(String(count)));
  it("envios concorrentes usam a reserva única e não repetem", async () => {
    const { client, updates } = fixture();
    deliver.mockResolvedValue({ status: "sent", delivered: 1 });
    expect(await Promise.all([flushAreaNotifications(client), flushAreaNotifications(client)])).toEqual([1, 0]);
    expect(deliver).toHaveBeenCalledTimes(1);
    expect(updates[0]?.["pushed_at"]).toEqual(expect.any(String));
    expect(updates[0]?.["push_claimed_at"]).toBeNull();
  });
  it.each(["failed", "no-devices"])("%s não conta como entrega e permite nova tentativa", async (status) => {
    const { client, updates } = fixture();
    deliver.mockResolvedValue({ status, delivered: 0 });
    expect(await flushAreaNotifications(client)).toBe(0);
    expect(updates[0]?.["pushed_at"]).toBeNull();
    expect(updates[0]?.["push_retry_at"]).toEqual(expect.any(String));
  });
  it("falha inesperada liberta a reserva e não bloqueia o aluno", async () => {
    const { client, updates, eq } = fixture();
    deliver.mockImplementationOnce(async () => { throw new Error("transport offline"); });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(await flushAreaNotifications(client)).toBe(0);
      expect(updates[0]?.["pushed_at"]).toBeNull();
      expect(eq).toHaveBeenCalledWith("id", "notice");
      expect(eq).toHaveBeenCalledWith("push_claimed_at", "2026-12-13T10:00:00Z");
    } finally { error.mockRestore(); }
  });
});
