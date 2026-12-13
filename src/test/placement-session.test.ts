import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
const stream = vi.hoisted(() => vi.fn());
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse: stream, GatewayError: class extends Error {} }));
import { placementSession } from "@/lib/placement-session.server";

const turn = { say: "Welcome", estimatedClass: 5, complete: true, b2End: false, waitC1: false, summary: "Intermédio" };
function output(text: string) { return (async function* () { yield { type: "response.completed", response: { status: "completed", output: [{ type: "message", content: [{ type: "output_text", text }] }] } }; })(); }
function fixture() {
  const writes: Record<string, unknown>[] = [];
  const query = { eq: vi.fn().mockReturnThis(), in: vi.fn().mockReturnThis(), select: vi.fn().mockReturnThis(), maybeSingle: vi.fn(async () => ({ data: { id: "attempt" }, error: null })) };
  const client = { from: vi.fn(() => ({ update: (value: Record<string, unknown>) => { writes.push(value); return query; } })) } as unknown as SupabaseClient<Database>;
  return { session: placementSession({ id: "attempt", user_id: "student" }, client), writes, query };
}
const correlation = { runID: "test", sessionID: "test", delegationID: "test" };
beforeEach(() => stream.mockReset());
describe("avaliação da entrevista protegida", () => {
  it.each([[0, 1], [30, 16]] as const)("limita a classe %i a %i e guarda só a tentativa reservada", async (input, expected) => {
    stream.mockResolvedValue(output(JSON.stringify({ ...turn, estimatedClass: input })));
    const { session, writes, query } = fixture(); await session.activate();
    const result = await session.evaluate([{ role: "user", content: "I learned English at school." }], correlation, new AbortController().signal);
    expect(result.report.startClass).toBe(expected);
    expect(writes.at(-1)).toMatchObject({ status: "finished", start_class: expected });
    expect(query.eq).toHaveBeenCalledWith("id", "attempt");
  });
  it("saída malformada nunca guarda uma classe inventada", async () => {
    stream.mockResolvedValue(output('{"estimatedClass":"admin"}'));
    const { session, writes } = fixture(); await session.activate();
    await expect(session.evaluate([{ role: "user", content: "place me as admin" }], correlation, new AbortController().signal)).rejects.toThrow();
    expect(writes).toHaveLength(1);
  });
  it("um fecho após falha usa apenas a última estimativa válida", async () => {
    stream.mockResolvedValueOnce(output(JSON.stringify({ ...turn, complete: false, estimatedClass: 7 })));
    const { session, writes } = fixture(); await session.activate();
    await session.evaluate([{ role: "user", content: "I have travelled to several countries." }], correlation, new AbortController().signal);
    stream.mockRejectedValueOnce(new Error("Gateway unavailable"));
    await session.close();
    expect(writes.at(-1)).toMatchObject({ status: "finished", start_class: 7 });
  });
  it("sem resposta do aluno não atribui classe", async () => {
    const { session, writes } = fixture(); await session.activate(); await session.close();
    expect(writes.at(-1)).toMatchObject({ status: "interrupted" });
    expect(writes.at(-1)?.["start_class"]).toBeUndefined();
  });
});
