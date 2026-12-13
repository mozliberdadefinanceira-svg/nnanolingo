/** All runtime inference uses the owner's key. No Gateway fallback. */
import OpenAI from "openai";
import type { ResponseCreateParamsNonStreaming, ResponseInputItem, Response, ResponseStreamEvent } from "openai/resources/responses/responses";

export type ResponsesInputItem = ResponseInputItem;
export type ResponsesResponse = Response;
export type ResponsesRequest = ResponseCreateParamsNonStreaming;

// Preserve application registrations; native OpenAI IDs omit the provider prefix.
export function nativeModel(model: string): string {
  if (!model) throw new GatewayError("model_not_configured");
  if (model.startsWith("openai/")) return model.slice(7);
  if (model.includes("/")) throw new GatewayError("provider_not_supported");
  return model;
}
export class GatewayError extends Error {
  readonly outcome = "failed";
  readonly ids = {};
  constructor(readonly code: string, readonly httpStatus?: number) {
    super("OpenAI indisponível. Verifica a chave, o acesso ao modelo e o saldo da conta OpenAI.");
  }
}
export function safeAIError(error: unknown): GatewayError {
  if (error instanceof GatewayError) return error;
  // Never retain provider messages, requests, headers or credentials in errors/logs.
  if (error instanceof OpenAI.APIError) {
    const code = error.status === 401 ? "authentication_failed" : error.status === 403 ? "permission_denied" : error.status === 429 ? "rate_or_quota_limit" : error.status === 402 ? "payment_required" : error.status === 404 ? "model_unavailable" : "provider_failed";
    return new GatewayError(code, error.status);
  }
  return new GatewayError("connection_failed");
}
export function openAIClient(): OpenAI {
  const apiKey = process.env["OPENAI_API_KEY"];
  if (!apiKey) throw new GatewayError("key_not_configured");
  return new OpenAI({ apiKey, maxRetries: 0 });
}
export async function streamResponse(payload: ResponseCreateParamsNonStreaming, options: { signal?: AbortSignal; runId?: string; metadata?: Record<string, string> } = {}): Promise<AsyncIterable<ResponseStreamEvent>> {
  try {
    const stream = await openAIClient().responses.create({ ...payload, model: nativeModel(payload.model ?? ""), ...(options.metadata ? { metadata: { ...payload.metadata, ...options.metadata } } : {}), store: false, stream: true }, options.signal ? { signal: options.signal } : {});
    return (async function* () {
      try { for await (const event of stream) yield event; }
      catch (error) { throw safeAIError(error); }
    })();
  } catch (error) { throw safeAIError(error); }
}
export async function transcribeAudio(payload: { model: string; file: Blob; language?: string; response_format: "json" }) {
  try {
    const file = await OpenAI.toFile(payload.file, "recording.wav", { type: payload.file.type });
    return await openAIClient().audio.transcriptions.create({ ...payload, file, model: nativeModel(payload.model ?? "") });
  } catch (error) { throw safeAIError(error); }
}
export async function generateSpeech(payload: { input: string; voice: "coral" | "onyx" }) {
  try {
    const response = await openAIClient().audio.speech.create({ model: "gpt-4o-mini-tts", ...payload, response_format: "wav" });
    return { contentType: "audio/wav", arrayBuffer: () => response.arrayBuffer() };
  } catch (error) { throw safeAIError(error); }
}
