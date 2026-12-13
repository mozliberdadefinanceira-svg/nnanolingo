/** Native OpenAI Live + trusted sideband; existing app protocol stays unchanged. */
import type { LiveCommand, LiveEvent, LiveModel } from "@lovable.dev/ai-gateway";
import type { LiveCreateParams } from "openai/resources/live/live";
import { GatewayError, nativeModel, openAIClient, safeAIError } from "./openai.server";
export type { LiveCommand, LiveEvent, LiveModel } from "@lovable.dev/ai-gateway";

type Event = LiveEvent<LiveModel>;
type Socket = { send(data: string): void; close(): void; message(fn: (data: string) => void): void; ended(fn: () => void): void };
async function sideband(id: string, signal?: AbortSignal): Promise<Socket> {
  const apiKey = process.env["OPENAI_API_KEY"];
  if (!apiKey) throw new GatewayError("key_not_configured");
  const url = `https://api.openai.com/v1/live/sessions/${encodeURIComponent(id)}/attach`;
  if ("WebSocketPair" in globalThis) {
    const response = await fetch(url, { headers: { Authorization: `Bearer ${apiKey}`, Upgrade: "websocket" }, ...(signal ? { signal } : {}), redirect: "manual" });
    const socket = (response as Response & { webSocket?: WebSocket & { accept(): void } }).webSocket;
    if (response.status !== 101 || !socket) throw new GatewayError("live_connection_failed", response.status);
    socket.accept();
    return { send: data => socket.send(data), close: () => socket.close(1000), message: fn => socket.addEventListener("message", e => fn(String(e.data))), ended: fn => { socket.addEventListener("close", fn); socket.addEventListener("error", fn); } };
  }
  const { WebSocket } = await import("ws");
  return new Promise((resolve, reject) => {
    const socket = new WebSocket(url.replace("https:", "wss:"), { headers: { Authorization: `Bearer ${apiKey}` }, followRedirects: false, maxPayload: 1024 * 1024, perMessageDeflate: false });
    const abort = () => { socket.terminate(); reject(new GatewayError("live_cancelled")); };
    if (signal?.aborted) return abort();
    signal?.addEventListener("abort", abort, { once: true });
    socket.once("error", () => reject(new GatewayError("live_connection_failed")));
    socket.once("unexpected-response", (_request, response) => { response.resume(); socket.terminate(); reject(new GatewayError("live_connection_failed", response.statusCode)); });
    socket.once("open", () => {
      signal?.removeEventListener("abort", abort);
      resolve({ send: data => socket.send(data), close: () => socket.close(1000), message: fn => socket.on("message", data => fn(data.toString())), ended: fn => { socket.on("close", fn); socket.on("error", fn); } });
    });
  });
}
export async function connectLive(payload: { type: "session.start"; session: { model: string; instructions?: string | null; audio?: { output?: { voice?: string } }; delegation?: { type: "client" } }; transport: { type: "webrtc"; sdp: string } }, options: { signal?: AbortSignal; runId?: string } = {}) {
  const client = openAIClient();
  const session: LiveCreateParams["session"] = { model: nativeModel(payload.session.model), instructions: payload.session.instructions ?? "", store: false, delegation: { type: "client" }, client: { data_channel: { allowed_client_events: [], allowed_server_events: "all" } } };
  if (payload.session.audio?.output?.voice) session.audio = { output: { voice: payload.session.audio.output.voice } };
  let created: Awaited<ReturnType<typeof client.live.create>> | undefined;
  let socket: Socket;
  try {
    created = await client.live.create({ session, transport: payload.transport }, options.signal ? { signal: options.signal } : {});
    options.signal?.throwIfAborted();
    socket = await sideband(created.session.id, options.signal);
  } catch (error) {
    if (created) await client.live.sessions.hangup(created.session.id).catch(() => undefined);
    throw safeAIError(error);
  }
  const events: Event[] = [{ type: "gateway.session.created", session: created.session, transport: created.transport }];
  let bufferedBytes = JSON.stringify(events).length;
  let wake: (() => void) | undefined;
  let finished = false, closing = false, consumed = false;
  let resolveClosed!: () => void;
  const closed = new Promise<void>(resolve => { resolveClosed = resolve; });
  const seen = new Set<string>();
  let drain: ReturnType<typeof setTimeout> | undefined;
  let heartbeat: ReturnType<typeof setTimeout> | undefined;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let lifetime: ReturnType<typeof setTimeout> | undefined;
  function enqueue(event: Event) {
    if (finished) return;
    const size = JSON.stringify(event).length;
    if (bufferedBytes + size > 4 * 1024 * 1024) { finish(); return; }
    events.push(event); bufferedBytes += size; wake?.(); wake = undefined;
  }
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(drain); clearTimeout(heartbeat); clearTimeout(idle); clearTimeout(lifetime);
    options.signal?.removeEventListener("abort", stop);
    socket.close(); wake?.(); resolveClosed();
  }
  function stop() {
    if (closing || finished) return;
    closing = true;
    clearTimeout(heartbeat); clearTimeout(idle); clearTimeout(lifetime);
    try { socket.send(JSON.stringify({ type: "session.close" })); } catch { finish(); }
    drain = setTimeout(finish, 15_000);
  }
  function expire(reason: string) { enqueue({ type: "gateway.session.closing", reason }); stop(); }
  function armHeartbeat(ms: number) { clearTimeout(heartbeat); heartbeat = setTimeout(() => expire("heartbeat_timeout"), ms); }
  function armIdle() { clearTimeout(idle); idle = setTimeout(() => expire("inactivity_timeout"), 120_000); }
  socket.message(data => {
    try {
      // Provider boundary: validate envelope, preserve native events/usage unchanged.
      const event: Event = JSON.parse(data);
      if (!event || typeof event.type !== "string") throw new Error();
      if ("event_id" in event && typeof event.event_id === "string") {
        if (seen.has(event.event_id)) return;
        seen.add(event.event_id);
        if (seen.size > 2000) { const first = seen.values().next().value; if (first) seen.delete(first); }
      }
      // Raw reflected input audio is unnecessary for the app and may exhaust the queue.
      if ((event as { type: string }).type === "session.input_audio.append") return;
      if (event.type === "session.input_transcript.delta" || event.type === "session.output_transcript.delta") armIdle();
      enqueue(event);
      if (event.type === "session.closed") finish();
    } catch { expire("invalid_provider_event"); }
  });
  socket.ended(() => { if (!finished) { enqueue({ type: "gateway.error", error: { message: "A ligação OpenAI terminou sem confirmação final." } }); finish(); } });
  options.signal?.addEventListener("abort", stop, { once: true });
  armHeartbeat(12_000); armIdle(); lifetime = setTimeout(() => expire("maximum_duration"), 3600_000);
  if (options.signal?.aborted) stop();
  return {
    closed,
    async send(event: LiveCommand<LiveModel>) {
      if (event.type === "session.close") { stop(); return; }
      if (closing || finished) throw new GatewayError("live_closed");
      if (event.type === "gateway.heartbeat") { armHeartbeat(5000); enqueue({ type: "gateway.heartbeat.ack" }); return; }
      try { socket.send(JSON.stringify(event)); } catch { stop(); throw new GatewayError("live_command_failed"); }
    },
    close() { stop(); return closed; },
    async *[Symbol.asyncIterator]() {
      if (consumed) throw new GatewayError("live_already_consumed");
      consumed = true;
      while (!finished || events.length) {
        const event = events.shift();
        if (event) { bufferedBytes -= JSON.stringify(event).length; yield event; }
        else await new Promise<void>(resolve => { wake = resolve; });
      }
    },
  };
}
