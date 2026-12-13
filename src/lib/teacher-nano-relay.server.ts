// Premium mode: the tutor speaks live over WebRTC. The browser owns the microphone and the
// audio; this relay owns the OpenAI session, the memory-backed answer and the saved transcript.
import {
  connectLive,
  type LiveEvent,
  type LiveModel,
} from "./openai-live.server";
import { streamResponse, type ResponsesInputItem } from "./openai.server";
import { createClient } from "@supabase/supabase-js";
import {
  commentaryChunks,
  validateLiveUpgrade,
  workerSocket,
  type LiveExecutionContext,
  type LiveSocket,
} from "./live-relay.server";

// The dev adapter and the worker entry both need the same origin/upgrade check.
export { validateLiveUpgrade };
import {
  teacherNanoInstructions,
  teacherNanoOpening,
  type TeacherNanoKind,
  type TeacherNanoMemory,
  type TeacherNanoVoice,
} from "./teacher-nano.persona";

const LIVE_MODEL = "openai/gpt-live-1.1" as const satisfies LiveModel;
const BACKEND_MODEL = "openai/gpt-6-astra" as const;
const HISTORY_LIMIT = 24;

// OpenAI's calm, warm woman's voice by default; a friendly man's voice on request.
const LIVE_VOICES: Record<TeacherNanoVoice, string> = { female: "marin", male: "ash" };

type Transcript = { role: "user" | "assistant"; text: string };
type ProviderEvent = LiveEvent<typeof LIVE_MODEL>;
type DelegationEvent = Extract<ProviderEvent, { type: "session.delegation.created" }>;
type VoiceSession = Awaited<ReturnType<typeof connectLive>>;

type WorkerSocket = WebSocket & { accept(): void };
declare const WebSocketPair: { new (): { 0: WorkerSocket; 1: WorkerSocket } };

function serverClient(accessToken?: string) {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) throw new Error("Missing Cloud environment");
  return createClient(url, key, {
    global: { headers: { apikey: key, ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}) } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// The ticket is the learner's own Cloud access token: it proves who is calling without any
// extra secret, and the thread is checked to belong to that same learner.
async function claimThread(token: unknown): Promise<{ userId: string; threadId: string; kind: TeacherNanoKind; voice: TeacherNanoVoice; memory: TeacherNanoMemory; accessToken: string }> {
  if (typeof token !== "string" || !token) throw new Error("Voice session ticket missing");
  const payload = JSON.parse(token) as { access_token?: string; thread_id?: string; kind?: string; voice?: string };
  if (!payload.access_token || !payload.thread_id) throw new Error("Voice session ticket incomplete");
  const kind: TeacherNanoKind = payload.kind === "chat" ? "chat" : "learn";
  const voice: TeacherNanoVoice = payload.voice === "male" ? "male" : "female";
  const client = serverClient(payload.access_token);
  const { data, error } = await client.auth.getUser(payload.access_token);
  if (error || !data.user) throw new Error("Voice session ticket rejected");
  const userId = data.user.id;
  const thread = await client
    .from("teacher_nano_threads")
    .select("id,user_id,kind")
    .eq("id", payload.thread_id)
    .maybeSingle();
  if (thread.error || !thread.data || thread.data.user_id !== userId) throw new Error("Voice conversation not found");
  const memory = await client
    .from("teacher_nano_memory")
    .select("name,dream,interests,repeated_errors,last_summary,english_level")
    .eq("user_id", userId)
    .maybeSingle();
  const row = memory.data ?? null;
  const wallet = await client.from("lilas_wallets").select("balance").eq("user_id", userId).maybeSingle();
  if (wallet.error || (wallet.data?.balance ?? 0) <= 0) throw new Error("INSUFFICIENT_LILAS");
  const list = (value: unknown) => (Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : []);
  return {
    userId,
    accessToken: payload.access_token,
    threadId: payload.thread_id,
    kind,
    voice,
    memory: {
      name: row?.name ?? null,
      dream: row?.dream ?? null,
      interests: list(row?.interests),
      repeatedErrors: list(row?.repeated_errors),
      lastSummary: row?.last_summary ?? null,
      englishLevel: row?.english_level ?? null,
    },
  };
}

async function saveMessages(userId: string, threadId: string, items: Array<{ role: "user" | "assistant"; content: string }>) {
  if (!items.length) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await supabaseAdmin.from("teacher_nano_messages").insert(items.map((m) => ({ user_id: userId, thread_id: threadId, ...m })));
  await supabaseAdmin.from("teacher_nano_threads").update({ updated_at: new Date().toISOString() }).eq("id", threadId);
}

export function handleTeacherNanoRequest(request: Request): Response {
  const waitUntil = (request as Request & Partial<LiveExecutionContext>).waitUntil;
  if (!waitUntil) return new Response("Live runtime unavailable", { status: 503 });
  const rejected = validateLiveUpgrade(request);
  if (rejected) return rejected;
  const pair = new WebSocketPair();
  pair[1].accept();
  bindTeacherNanoConnection(workerSocket(pair[1]), { waitUntil });
  const response: ResponseInit & { webSocket: WebSocket } = { status: 101, webSocket: pair[0] };
  return new Response(null, response);
}

export function bindTeacherNanoConnection(browser: LiveSocket, execution: LiveExecutionContext): void {
  const runID = crypto.randomUUID();
  const setupAbort = new AbortController();
  let gateway: VoiceSession | undefined;
  let sessionID: string | undefined;
  let closing = false;
  let finished = false;
  let claim: Awaited<ReturnType<typeof claimThread>> | undefined;
  let task: AbortController | undefined;
  let revision = 0;
  const transcripts: Transcript[] = [];
  const backendMessages: ResponsesInputItem[] = [];
  const pendingDelegations: DelegationEvent[] = [];
  const delegations = new Set<string>();
  let transcriptCursor = 0;
  let browserReady = false;
  let greetingRequested = false;
  let greetingCommand: { id: string; type: "instructions" | "commentary" } | undefined;
  let greetingTimer: ReturnType<typeof setTimeout> | undefined;
  let restartTimer: ReturnType<typeof setTimeout> | undefined;
  let billingTimer: ReturnType<typeof setInterval> | undefined;
  let billingLastAt = 0;
  let billingBusy = false;

  const startTimer = setTimeout(() => {
    emit({ type: "app.error", error: { message: "Voice startup message timed out" } });
    stop();
  }, 5000);

  function emit(event: object) {
    if (browser.readyState !== 1) return;
    try {
      browser.send(JSON.stringify(event));
    } catch {
      stop();
    }
  }

  function sendGateway(event: Parameters<VoiceSession["send"]>[0]) {
    if (!gateway || closing) return;
    execution.waitUntil(
      gateway.send(event).catch(() => {
        emit({ type: "app.error", error: { message: "Voice command could not be sent" } });
        stop();
      }),
    );
  }

  function clearGreeting() {
    clearTimeout(greetingTimer);
    greetingCommand = undefined;
  }

  async function settlePremium() {
    if (!claim || !billingLastAt || billingBusy) return;
    const now = Date.now();
    const seconds = Math.min(900, Math.max(0, (now - billingLastAt) / 1000));
    billingLastAt = now;
    if (seconds < 0.1) return;
    billingBusy = true;
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const result = await supabaseAdmin.rpc("consume_teacher_lilas_trusted", {
        _user: claim.userId,
        _mode: "premium", _seconds: seconds, _reference: crypto.randomUUID(),
      });
      if (result.error) {
        emit({ type: "app.error", error: { message: result.error.message.includes("INSUFFICIENT_LILAS") ? "Não tens Lilas suficientes para continuar. Compra Lilas para falar com o Teacher Nano." : "Estamos a fazer uma pequena atualização. Em breve tudo voltará ao normal." } });
        stop();
      }
    } finally {
      billingBusy = false;
    }
  }

  function startBilling() {
    if (billingLastAt || !claim) return;
    billingLastAt = Date.now();
    billingTimer = setInterval(() => { void settlePremium(); }, 15_000);
  }

  function finish() {
    if (finished) return;
    finished = closing = true;
    clearTimeout(startTimer);
    clearTimeout(restartTimer);
    clearInterval(billingTimer);
    if (billingLastAt) execution.waitUntil(settlePremium());
    clearGreeting();
    pendingDelegations.length = 0;
    setupAbort.abort();
    if (gateway) execution.waitUntil(gateway.close());
    try {
      browser.close(1000, "Call ended");
    } catch {
      /* already closed */
    }
  }

  function stop() {
    if (closing) return;
    closing = true;
    pendingDelegations.length = 0;
    clearTimeout(restartTimer);
    clearTimeout(startTimer);
    clearInterval(billingTimer);
    if (billingLastAt) execution.waitUntil(settlePremium());
    clearGreeting();
    if (gateway) execution.waitUntil(gateway.close());
    else finish();
  }

  function requestGreeting() {
    if (!claim || !browserReady || !sessionID || greetingRequested || closing) return;
    const content = teacherNanoOpening({ kind: claim.kind, voice: claim.voice, name: claim.memory.name });
    greetingRequested = true;
    greetingCommand = { id: crypto.randomUUID(), type: "instructions" };
    greetingTimer = setTimeout(() => {
      clearGreeting();
      emit({ type: "app.greeting.error", error: { message: "The opening could not be confirmed" } });
    }, 10_000);
    sendGateway({ type: "session.instructions.append", event_id: greetingCommand.id, delegation_id: null, content });
  }

  function scheduleDelegation() {
    clearTimeout(restartTimer);
    if (closing || task || pendingDelegations.length === 0) return;
    restartTimer = setTimeout(() => void runDelegation(), 300);
  }

  function deliverResult(delegationID: string, answer: string) {
    if (closing) return;
    if (!gateway) return stop();
    try {
      for (const content of commentaryChunks(answer)) {
        sendGateway({
          type: "session.commentary.append",
          event_id: crypto.randomUUID(),
          delegation_id: delegationID,
          content,
        });
      }
      pendingDelegations.shift();
    } catch {
      stop();
    }
  }

  async function runDelegation() {
    const event = pendingDelegations[0];
    const id = event?.delegation?.id;
    if (!event || !id || !sessionID || !claim || closing || task) return;
    const updates = transcripts.slice(transcriptCursor);
    transcriptCursor = transcripts.length;
    if (!updates.some((t) => t.role === "user" && t.text.trim())) return;
    const controller = new AbortController();
    task = controller;
    const taskRevision = revision;
    try {
      const history = [...backendMessages, ...updates.map((t) => ({ role: t.role, content: t.text }))];
      backendMessages.push(...updates.map((t) => ({ role: t.role, content: t.text })));
      const instructions = teacherNanoInstructions({
        kind: claim.kind,
        mode: "premium",
        voice: claim.voice,
        memory: claim.memory,
      });
      let answer = "";
      let completed = false;
      const stream = await streamResponse({ model: BACKEND_MODEL, instructions, input: history.slice(-HISTORY_LIMIT * 2) });
      for await (const next of stream) {
        if (next.type === "response.output_text.delta") answer += next.delta;
        if (next.type === "response.completed") completed = next.response.status === "completed";
      }
      if (closing || controller.signal.aborted || taskRevision !== revision) return;
      if (!completed || !answer.trim()) throw new Error("Incomplete answer");
      deliverResult(id, answer.trim());
      execution.waitUntil(
        saveMessages(claim.userId, claim.threadId, [
          ...updates.filter((t) => t.role === "user").map((t) => ({ role: "user" as const, content: t.text })),
          { role: "assistant", content: answer.trim() },
        ]),
      );
    } catch {
      if (closing || controller.signal.aborted) return;
      emit({ type: "app.error", error: { message: "O Teacher Nano não respondeu. Tenta outra vez." } });
      stop();
    } finally {
      if (task === controller) task = undefined;
      scheduleDelegation();
    }
  }

  function queueDelegation(event: DelegationEvent) {
    const id = event.delegation?.id;
    if (!id || delegations.has(id)) return;
    delegations.add(id);
    pendingDelegations.push(event);
    emit({ type: "app.delegation.pending", delegation_id: id });
    scheduleDelegation();
  }

  function receiveGateway(event: ProviderEvent) {
    try {
      if (browser.readyState === 1) browser.send(JSON.stringify(event));
      if (event.type === "session.closed") return finish();
      if (event.type === "gateway.session.closing" || event.type === "gateway.error") return stop();
      if (closing) return;
      if (event.type === "gateway.session.created") {
        sessionID = event.session?.id;
        requestGreeting();
      }
      if (
        greetingCommand &&
        event.type === `session.${greetingCommand.type}.appended` &&
        "client_event_id" in event &&
        event.client_event_id === greetingCommand.id
      ) {
        if (greetingCommand.type === "instructions") {
          greetingCommand = { id: crypto.randomUUID(), type: "commentary" };
          sendGateway({
            type: "session.commentary.append",
            event_id: greetingCommand.id,
            delegation_id: null,
            content: "Begin the conversation now, following the instructions provided.",
          });
        } else {
          clearGreeting();
          startBilling();
          emit({ type: "app.greeting.accepted" });
        }
      } else if (greetingCommand && event.type === "error" && event.error?.client_event_id === greetingCommand.id) {
        clearGreeting();
        emit({ type: "app.greeting.error", error: { message: event.error.message ?? "The opening was rejected" } });
      }
      if (event.type === "session.input_transcript.delta" || event.type === "session.output_transcript.delta") {
        const role: Transcript["role"] = event.type === "session.input_transcript.delta" ? "user" : "assistant";
        if (!event.delta?.trim()) return;
        transcripts.push({ role, text: event.delta });
        if (role === "user") revision++;
        scheduleDelegation();
      } else if (event.type === "session.delegation.created") {
        if (event.delegation?.target === "client") queueDelegation(event);
      }
    } catch {
      emit({ type: "app.error", error: { message: "Invalid voice event or lost connection" } });
      stop();
    }
  }

  async function startSession(sdp: string, ticket: unknown) {
    if (closing || browser.readyState !== 1) return;
    clearTimeout(startTimer);
    try {
      claim = await claimThread(ticket);
    } catch (error) {
      const insufficient = error instanceof Error && error.message === "INSUFFICIENT_LILAS";
      emit({ type: "app.error", error: { message: insufficient ? "Não tens Lilas suficientes para continuar. Compra Lilas para falar com o Teacher Nano." : "Estamos a fazer uma pequena atualização. Em breve tudo voltará ao normal." } });
      return stop();
    }
    const accepted = await connectLive(
      {
        type: "session.start",
        session: {
          model: LIVE_MODEL,
          instructions: teacherNanoInstructions({ kind: claim.kind, mode: "premium", voice: claim.voice, memory: claim.memory }),
          audio: { output: { voice: LIVE_VOICES[claim.voice] } },
          delegation: { type: "client" },
        },
        transport: { type: "webrtc", sdp },
      },
      { signal: setupAbort.signal, runId: runID },
    );
    if (closing || browser.readyState !== 1) {
      execution.waitUntil(accepted.close());
      return;
    }
    gateway = accepted;
    execution.waitUntil(
      (async () => {
        try {
          for await (const event of accepted) receiveGateway(event);
        } catch {
          if (!closing) emit({ type: "app.error", error: { message: "Voice gateway connection failed" } });
        } finally {
          finish();
        }
      })(),
    );
  }

  browser.onMessage((data) => {
    try {
      const event = JSON.parse(String(data)) as { type?: string; sdp?: string; ticket?: unknown };
      if (event.type === "app.start") {
        if (typeof event.sdp !== "string") throw new Error("Missing voice session offer");
        void startSession(event.sdp, event.ticket).catch(() => {
          emit({ type: "app.error", error: { message: "Voice session could not start" } });
          stop();
        });
      } else if (event.type === "app.ready") {
        browserReady = true;
        requestGreeting();
      } else if (event.type === "session.close" || event.type === "app.stop") {
        stop();
      }
    } catch {
      emit({ type: "app.error", error: { message: "Invalid voice message" } });
      stop();
    }
  });
  browser.onClose(() => stop());
  browser.onError(() => stop());
}
