import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ create: vi.fn(), hangup: vi.fn(), sent: [] as string[], handlers: new Map<string, (data?: unknown) => void>(), closed: vi.fn() }));
vi.mock("@/lib/openai.server", async importOriginal => {
  const original = await importOriginal<typeof import("@/lib/openai.server")>();
  return { ...original, openAIClient: () => ({ live: { create: api.create, sessions: { hangup: api.hangup } } }) };
});
vi.mock("ws", () => ({ WebSocket: class {
  once(type: string, fn: () => void) { if (type === "open") queueMicrotask(fn); }
  on(type: string, fn: (data?: unknown) => void) { api.handlers.set(type, fn); }
  send(data: string) { api.sent.push(data); }
  close() { api.closed(); }
  terminate() { api.closed(); }
} }));
import { connectLive } from "@/lib/openai-live.server";
const payload = { type: "session.start" as const, session: { model: "openai/gpt-live-1.1", instructions: "teacher", audio: { output: { voice: "marin" } }, delegation: { type: "client" as const } }, transport: { type: "webrtc" as const, sdp: "browser-offer" } };
beforeEach(() => { vi.stubEnv("OPENAI_API_KEY", "unit-test-only"); api.handlers.clear(); api.sent.length = 0; api.closed.mockReset(); api.create.mockReset(); api.hangup.mockReset(); api.hangup.mockResolvedValue(undefined); api.create.mockResolvedValue({ session: { id: "live_test" }, transport: { type: "webrtc", sdp: "provider-answer" } }); });
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });
describe("native OpenAI Live", () => {
  it("keeps registered model, client delegation and server-only command control", async () => {
    const live = await connectLive(payload);
    expect(api.create.mock.calls[0]?.[0].session).toMatchObject({ model: "gpt-live-1.1", store: false, delegation: { type: "client" }, client: { data_channel: { allowed_client_events: [] } } });
    const iterator = live[Symbol.asyncIterator]();
    expect((await iterator.next()).value).toMatchObject({ type: "gateway.session.created", transport: { sdp: "provider-answer" } });
    await live.send({ type: "gateway.heartbeat" });
    expect((await iterator.next()).value).toMatchObject({ type: "gateway.heartbeat.ack" });
    await live.send({ type: "session.commentary.append", delegation_id: "delegation-test", content: "answer" });
    expect(JSON.parse(api.sent[0] ?? "{}")).toMatchObject({ type: "session.commentary.append", delegation_id: "delegation-test" });
    api.handlers.get("message")?.(JSON.stringify({ type: "session.closed", usage: { seconds: 23 }, reason: "requested" }));
    expect((await iterator.next()).value).toMatchObject({ type: "session.closed", usage: { seconds: 23 } });
    await live.closed; expect(api.closed).toHaveBeenCalledOnce();
  });
  it("keeps native transcripts, delegation and usage, deduplicating replayed events", async () => {
    const live = await connectLive(payload); const iterator = live[Symbol.asyncIterator](); await iterator.next();
    const transcript = { type: "session.input_transcript.delta", event_id: "event-1", delta: "Hello", start_ms: 10, end_ms: 30 };
    api.handlers.get("message")?.(JSON.stringify(transcript)); api.handlers.get("message")?.(JSON.stringify(transcript));
    api.handlers.get("message")?.(JSON.stringify({ type: "session.delegation.created", event_id: "event-2", offset_ms: 30, delegation: { id: "d", type: "delegation", target: "client" } }));
    expect((await iterator.next()).value).toEqual(transcript); expect((await iterator.next()).value?.type).toBe("session.delegation.created");
    const closing = live.close(); expect(JSON.parse(api.sent.at(-1) ?? "{}").type).toBe("session.close");
    api.handlers.get("message")?.(JSON.stringify({ type: "session.closed", usage: { seconds: 10 } })); await closing;
  });
  it("lost media heartbeat closes the same session without creating another", async () => {
    vi.useFakeTimers(); const starting = connectLive(payload); await vi.runAllTicks(); const live = await starting;
    await live.send({ type: "gateway.heartbeat" }); await vi.advanceTimersByTimeAsync(5000);
    expect(JSON.parse(api.sent.at(-1) ?? "{}").type).toBe("session.close");
    await vi.advanceTimersByTimeAsync(15_000); await live.closed; expect(api.create).toHaveBeenCalledOnce();
  });
  it("cancellation after creation cleans the accepted provider session", async () => {
    const controller = new AbortController(); api.create.mockImplementation(async () => { controller.abort(); return { session: { id: "live_test" }, transport: { type: "webrtc", sdp: "answer" } }; });
    await expect(connectLive(payload, { signal: controller.signal })).rejects.toThrow(); expect(api.hangup).toHaveBeenCalledWith("live_test");
  });
});
