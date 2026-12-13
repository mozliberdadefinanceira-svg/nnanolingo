import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { GatewayError, generateSpeech, streamResponse, transcribeAudio } from "@lovable.dev/ai-gateway";
import { readRecentTeacherHistory as readHistory } from "./teacher-nano-history";
import { measureTeacherRecording, teacherWavSpeechSeconds } from "./teacher-nano-audio";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { AI_UPDATE_MESSAGE, audioDurationSeconds, INSUFFICIENT_LILAS_MESSAGE, transcriptionText } from "./lilas";
import {
  teacherNanoInstructions,
  teacherNanoOpening,
  type TeacherNanoKind,
  type TeacherNanoMemory,
  type TeacherNanoMode,
  type TeacherNanoVoice,
} from "./teacher-nano.persona";

const kind = z.enum(["learn", "chat"]);
const mode = z.enum(["premium", "economy"]);
const voice = z.enum(["female", "male"]);

// Gemini's calm, warm prebuilt voices: Kore reads as a woman's voice, Puck as a man's.
const VOICE_NAMES: Record<TeacherNanoVoice, string> = { female: "Kore", male: "Puck" };


const MAX_AUDIO_BYTES = 4 * 1024 * 1024;

const threadInput = z.object({ kind, mode: mode.default("economy"), voice: voice.default("female") });
const turnInput = z.object({
  threadId: z.string().uuid(),
  kind,
  mode: mode.default("economy"),
  voice: voice.default("female"),
  text: z.string().max(4000).optional(),
  audio: z.string().max(6_000_000).optional(),
  audioMime: z.string().max(60).default("audio/webm"),
  levelNote: z.string().max(400).optional(),
});

function fail(message: string): never {
  throw new Error(message);
}

function teacherFailure(error: unknown): never {
  if (error instanceof GatewayError) {
    console.error("Teacher Nano AI unavailable", { code: error.code, outcome: error.outcome, ids: error.ids });
  } else console.error("Teacher Nano AI failure", error instanceof Error ? error.message : error);
  fail(AI_UPDATE_MESSAGE);
}

async function requireBalance(supabase: { from: (t: string) => any }, userId: string) {
  const wallet = await supabase.from("lilas_wallets").select("balance").eq("user_id", userId).maybeSingle();
  if (wallet.error) fail("Não foi possível verificar as tuas Lilas.");
  if ((wallet.data?.balance ?? 0) <= 0) fail(INSUFFICIENT_LILAS_MESSAGE);
  return Number(wallet.data.balance);
}

function memoryFromRow(row: {
  name?: string | null;
  dream?: string | null;
  interests?: unknown;
  repeated_errors?: unknown;
  last_summary?: string | null;
  english_level?: string | null;
} | null): TeacherNanoMemory {
  if (!row) return {};
  const list = (value: unknown) => (Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : []);
  return {
    name: row.name ?? null,
    dream: row.dream ?? null,
    interests: list(row.interests),
    repeatedErrors: list(row.repeated_errors),
    lastSummary: row.last_summary ?? null,
    englishLevel: row.english_level ?? null,
  };
}

async function readMemory(supabase: { from: (t: string) => any }, userId: string): Promise<TeacherNanoMemory> {
  const result = await supabase.from("teacher_nano_memory").select("*").eq("user_id", userId).maybeSingle();
  if (result.error && result.error.code !== "PGRST116") fail("Não foi possível ler a tua memória.");
  return memoryFromRow(result.data ?? null);
}


async function addMessage(
  supabase: { from: (t: string) => any },
  userId: string,
  threadId: string,
  role: "user" | "assistant",
  content: string,
) {
  const result = await supabase
    .from("teacher_nano_messages")
    .insert({ user_id: userId, thread_id: threadId, role, content });
  if (result.error) fail("Não foi possível guardar a mensagem.");
}

// Opens a conversation: creates the thread, reads what the tutor already knows about the learner,
// and returns the line the tutor should say first.
export const openTeacherNanoThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => threadInput.parse(value))
  .handler(async ({ context, data }) => {
    const balance = await requireBalance(context.supabase, context.userId);
    const created = await context.supabase
      .from("teacher_nano_threads")
      .insert({ user_id: context.userId, kind: data.kind, mode: data.mode })
      .select("id")
      .single();
    if (created.error || !created.data) fail("Não foi possível abrir a conversa.");
    const memory = await readMemory(context.supabase, context.userId);
    const opening = teacherNanoOpening({ kind: data.kind, voice: data.voice, name: memory.name });
    // The first line belongs to the record too, so the history reads like the conversation did.
    await addMessage(context.supabase, context.userId, String(created.data.id), "assistant", opening);
    return {
      threadId: String(created.data.id),
      memory,
      opening,
      balance,
    };
  });

// One turn of the Económico mode: spoken audio (or typed text) in, the tutor's reply and its
// read-aloud audio out. Premium mode never calls this: it speaks live over the voice relay.
export const teacherNanoTurn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => turnInput.parse(value))
  .handler(async ({ context, data }) => {
    await requireBalance(context.supabase, context.userId);
    const thread = await context.supabase.from("teacher_nano_threads").select("id").eq("id", data.threadId).eq("user_id", context.userId).maybeSingle();
    if (thread.error || !thread.data) fail("Não foi possível abrir esta conversa.");
    const history = await readHistory(context.supabase, context.userId, data.threadId);
    const memory = await readMemory(context.supabase, context.userId);

    let studentSeconds = 0;
    let userText = (data.text ?? "").trim();
    if (data.audio) {
      const bytes = Uint8Array.from(atob(data.audio), (c) => c.charCodeAt(0));
      if (bytes.byteLength < 1000) fail("A gravação ficou demasiado curta. Grava outra vez.");
      if (bytes.byteLength > MAX_AUDIO_BYTES) fail("A gravação ficou demasiado longa.");
      let measured: ReturnType<typeof measureTeacherRecording>;
      try { measured = measureTeacherRecording(bytes); } catch { fail("Não consegui ler a gravação. Grava outra vez ou escreve a tua resposta."); }
      studentSeconds = measured.seconds;
      try {
        const heard = await transcribeAudio({
          model: "openai/gpt-transcribe",
          file: new Blob([measured.bytes], { type: "audio/wav" }),
          language: "en",
          response_format: "json",
        });
        userText = transcriptionText(heard);
      } catch (error) {
        teacherFailure(error);
      }
    }
    if (!userText) fail("Não ouvi nada. Fala outra vez ou escreve a tua resposta.");

    const instructions = teacherNanoInstructions({
      kind: data.kind,
      mode: "economy",
      voice: data.voice,
      memory,
      levelNote: data.levelNote,
    });
    const input = [...history.map((m) => ({ role: m.role, content: m.content })), { role: "user" as const, content: userText }];

    let reply = "";
    let completed = false;
    try {
      const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions, input });
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") reply += event.delta;
        if (event.type === "response.completed") completed = event.response.status === "completed";
      }
    } catch (error) {
      teacherFailure(error);
    }
    if (!completed || !reply.trim()) fail(AI_UPDATE_MESSAGE);

    let audio = "";
    let audioMime = "audio/mpeg";
    let teacherSeconds = 0;
    let voiceUnavailable = false;
    try {
      const spoken = await generateSpeech({
        model: "google/gemini-3.1-flash-tts-preview",
        contents: [{ role: "user", parts: [{ text: reply.trim() }] }],
        generationConfig: {
          speechConfig: {
            languageCode: "en-US",
            voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAMES[data.voice] } },
          },
        },
      });
      audioMime = spoken.contentType || "audio/mpeg";
      const buffer = new Uint8Array(await spoken.arrayBuffer());
      teacherSeconds = audioMime.includes("wav") ? teacherWavSpeechSeconds(buffer) : audioDurationSeconds(buffer, audioMime);
      if (data.audio && !(teacherSeconds > 0)) fail(AI_UPDATE_MESSAGE);
      let binary = "";
      for (let i = 0; i < buffer.length; i += 1) binary += String.fromCharCode(buffer[i] ?? 0);
      audio = btoa(binary);
    } catch (error) {
      voiceUnavailable = true;
      console.error("Teacher Nano speech failed", error instanceof GatewayError ? error.code : error instanceof Error ? error.message : error);
    }

    const chargeMode = data.audio ? "economy" : "text";
    if (data.audio && voiceUnavailable) fail(AI_UPDATE_MESSAGE);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const charged = await supabaseAdmin.rpc("complete_teacher_turn_trusted", {
      _user: context.userId,
      _thread_id: data.threadId,
      _user_text: userText,
      _reply: reply.trim(),
      _mode: chargeMode,
      _seconds: studentSeconds + teacherSeconds,
      _reference: crypto.randomUUID(),
    });
    if (charged.error) {
      if (charged.error.message.includes("INSUFFICIENT_LILAS")) fail(INSUFFICIENT_LILAS_MESSAGE);
      console.error("Teacher Nano charge/save failed", charged.error.message);
      fail("Não foi possível concluir a resposta. Nenhuma Lila foi descontada.");
    }
    const charge = charged.data as { balance?: number; charged?: number; remainingSeconds?: number } | null;
    return {
      userText,
      reply: reply.trim(),
      audio,
      audioMime,
      voiceUnavailable,
      balance: Number(charge?.balance ?? 0),
      charged: Number(charge?.charged ?? 0),
      remainingSeconds: Number(charge?.remainingSeconds ?? 0),
    };
  });

// Reads a line out loud in the tutor's voice. Used for the opening line of a conversation.
export const teacherNanoSpeak = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ text: z.string().min(1).max(1200), voice: voice.default("female") }).parse(value))
  .handler(async ({ data }) => {
    try {
      const spoken = await generateSpeech({
        model: "google/gemini-3.1-flash-tts-preview",
        contents: [{ role: "user", parts: [{ text: data.text }] }],
        generationConfig: {
          speechConfig: {
            languageCode: "en-US",
            voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAMES[data.voice] } },
          },
        },
      });
      const buffer = new Uint8Array(await spoken.arrayBuffer());
      let binary = "";
      for (let i = 0; i < buffer.length; i += 1) binary += String.fromCharCode(buffer[i] ?? 0);
      return { audio: btoa(binary), audioMime: spoken.contentType || "audio/mpeg", unavailable: false };
    } catch (error) {
      console.error("Teacher Nano speech failed", error instanceof GatewayError ? error.code : error instanceof Error ? error.message : error);
      return { audio: "", audioMime: "audio/mpeg", unavailable: true };
    }
  });

// Reads the learner's saved conversations, newest first, with their messages.
export const listTeacherNanoThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const threads = await context.supabase
      .from("teacher_nano_threads")
      .select("id,kind,mode,title,created_at,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false })
      .limit(30);
    if (threads.error) fail("Não foi possível listar as tuas conversas.");
    return (threads.data ?? []) as Array<{
      id: string;
      kind: TeacherNanoKind;
      mode: TeacherNanoMode;
      title: string | null;
      created_at: string;
      updated_at: string;
    }>;
  });

export const readTeacherNanoThread = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ threadId: z.string().uuid() }).parse(value))
  .handler(async ({ context, data }) => {
    const messages = await readHistory(context.supabase, context.userId, data.threadId);
    return messages;
  });

export const deleteTeacherNanoThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ threadId: z.string().uuid() }).parse(value))
  .handler(async ({ context, data }) => {
    const removed = await context.supabase
      .from("teacher_nano_threads")
      .delete()
      .eq("user_id", context.userId)
      .eq("id", data.threadId);
    if (removed.error) fail("Não foi possível apagar a conversa.");
    return { deleted: true };
  });

// Runs once when the learner leaves a conversation: pulls the durable facts out of the
// transcript and keeps them for the next one.
export const consolidateTeacherNanoMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ threadId: z.string().uuid() }).parse(value))
  .handler(async ({ context, data }) => {
    const history = await readHistory(context.supabase, context.userId, data.threadId);
    if (history.length < 4) return { saved: false };
    const transcript = history.map((m) => `${m.role === "user" ? "ALUNO" : "PROFESSOR"}: ${m.content}`).join("\n");
    let parsed: Record<string, unknown> = {};
    let completed = false;
    try {
      const stream = await streamResponse({
        model: "openai/gpt-6-astra",
        instructions:
          "You read a language-learning conversation and keep only what is worth remembering next time. Return JSON only.",
        input: [
          {
            role: "user",
            content: `Conversation:\n${transcript}\n\nReturn JSON with keys name (string or null), dream (string or null), interests (array of short strings), repeatedErrors (array of short strings: words or grammar the learner keeps getting wrong), englishLevel (short string like A1, A2, B1, B2 or null), lastSummary (one or two sentences about what was talked about).`,
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "teacher_nano_memory",
            strict: true,
            schema: {
              type: "object",
              additionalProperties: false,
              required: ["name", "dream", "interests", "repeatedErrors", "englishLevel", "lastSummary"],
              properties: {
                name: { type: ["string", "null"] },
                dream: { type: ["string", "null"] },
                interests: { type: "array", items: { type: "string" } },
                repeatedErrors: { type: "array", items: { type: "string" } },
                englishLevel: { type: ["string", "null"] },
                lastSummary: { type: "string" },
              },
            },
          },
        },
      });
      let output = "";
      for await (const event of stream) {
        if (event.type === "response.output_text.delta") output += event.delta;
        if (event.type === "response.completed") completed = event.response.status === "completed";
      }
      if (!completed) return { saved: false };
      parsed = JSON.parse(output) as Record<string, unknown>;
    } catch (error) {
      console.error("Teacher Nano memory consolidation failed", error instanceof Error ? error.message : error);
      return { saved: false };
    }

    const list = (value: unknown) => (Array.isArray(value) ? value.filter((x): x is string => typeof x === "string").slice(0, 12) : []);
    const row = {
      user_id: context.userId,
      name: typeof parsed["name"] === "string" ? parsed["name"].slice(0, 120) : null,
      dream: typeof parsed["dream"] === "string" ? parsed["dream"].slice(0, 400) : null,
      interests: list(parsed["interests"]),
      repeated_errors: list(parsed["repeatedErrors"]),
      english_level: typeof parsed["englishLevel"] === "string" ? parsed["englishLevel"].slice(0, 40) : null,
      last_summary: typeof parsed["lastSummary"] === "string" ? parsed["lastSummary"].slice(0, 600) : null,
      updated_at: new Date().toISOString(),
    };
    const saved = await context.supabase.from("teacher_nano_memory").upsert(row, { onConflict: "user_id" });
    if (saved.error) fail("Não foi possível guardar a memória.");
    return { saved: true };
  });

export const teacherNanoGreeting = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((value) => z.object({ kind, voice: voice.default("female") }).parse(value))
  .handler(async ({ context, data }) => {
    const memory = await readMemory(context.supabase, context.userId);
    return teacherNanoOpening({ kind: data.kind, voice: data.voice, name: memory.name });
  });
