import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { NotificationDraft } from "@/lib/notifications";
const send = vi.hoisted(() => vi.fn());
vi.mock("@noble/curves/nist.js", () => ({ p256: { getPublicKey: () => new Uint8Array(65) } }));
vi.mock("web-push", () => ({ default: { setVapidDetails: vi.fn(), sendNotification: send } }));
import { deliverNotification } from "@/lib/notifications.server";
const notice: NotificationDraft = { kind: "area_event", category: "account", dedupeKey: "test:notice", title: "Nova conta", body: "Conta criada", url: "/administracao", ttl: 3600, localDay: null };
function fixture(logError: { code: string } | null = null) {
  const deleted: string[] = [];
  const client = { from(table: string) {
    const result = table === "push_subscriptions" ? { data: [{ id: "device", endpoint: "https://example.invalid/push", p256dh: "test", auth: "test", failed_count: 0 }], error: null } : { data: logError ? null : { id: "log" }, error: logError };
    return {
      select() { return this; }, eq() { return this; }, order() { return this; }, limit() { return this; }, insert() { return this; }, update() { return this; }, gte() { return this; },
      delete() { deleted.push(table); return this; },
      async maybeSingle() { return result; }, then(resolve: (value: typeof result) => void) { return Promise.resolve(resolve(result)); },
    };
  } } as unknown as SupabaseClient<Database>;
  return { client, deleted };
}
beforeEach(() => { send.mockReset(); vi.stubEnv("VAPID_PRIVATE_KEY", Buffer.alloc(32, 1).toString("base64url")); });
afterEach(() => vi.unstubAllEnvs());
describe("entrega real de avisos", () => {
  it("falha de todos os aparelhos não conta como enviado e liberta a deduplicação", async () => {
    const { client, deleted } = fixture();
    send.mockRejectedValueOnce(new Error("network offline"));
    expect(await deliverNotification(client, "student", notice, false)).toMatchObject({ status: "failed", delivered: 0 });
    expect(deleted).toContain("notification_log");
  });
  it("sucesso mantém o registo e conta apenas o aparelho que recebeu", async () => {
    const { client, deleted } = fixture(); send.mockResolvedValue({});
    expect(await deliverNotification(client, "student", notice, false)).toEqual({ status: "sent", delivered: 1, devices: 1 });
    expect(deleted).not.toContain("notification_log");
  });
  it("uma falha de gravação não é confundida com aviso duplicado", async () => {
    const { client } = fixture({ code: "42501" });
    await expect(deliverNotification(client, "student", notice, false)).rejects.toThrow("Não foi possível registar");
    expect(send).not.toHaveBeenCalled();
  });
});
