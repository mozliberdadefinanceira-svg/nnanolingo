import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const api = vi.hoisted(() => ({ responses: vi.fn(), speech: vi.fn(), transcribe: vi.fn(), configs: [] as Array<{ maxRetries?: number; hasKey: boolean }> }));
vi.mock("openai", () => {
  class APIError extends Error { constructor(readonly status: number) { super("private provider diagnostics"); } }
  class OpenAI {
    static APIError = APIError;
    static toFile = async (blob: Blob) => blob;
    constructor(config: { apiKey?: string; maxRetries?: number }) { api.configs.push({ hasKey: !!config.apiKey, ...(config.maxRetries !== undefined ? { maxRetries: config.maxRetries } : {}) }); }
    responses = { create: api.responses };
    audio = { speech: { create: api.speech }, transcriptions: { create: api.transcribe } };
  }
  return { default: OpenAI };
});
import OpenAI from "openai";
import { generateSpeech, nativeModel, openAIClient, safeAIError, streamResponse, transcribeAudio } from "@/lib/openai.server";
beforeEach(() => { vi.stubEnv("OPENAI_API_KEY", "unit-test-only"); api.responses.mockReset(); api.speech.mockReset(); api.transcribe.mockReset(); api.configs.length = 0; });
afterEach(() => vi.unstubAllEnvs());
describe("owner OpenAI provider", () => {
  it("preserves registered models without their Gateway prefix", () => {
    expect(nativeModel("openai/gpt-6-astra")).toBe("gpt-6-astra");
    expect(nativeModel("openai/gpt-6-luna")).toBe("gpt-6-luna");
    expect(nativeModel("openai/gpt-transcribe")).toBe("gpt-transcribe");
    expect(() => nativeModel("google/gemini-model")).toThrow();
  });
  it("missing own key never falls back to a managed key", () => {
    vi.stubEnv("OPENAI_API_KEY", "");
    expect(() => openAIClient()).toThrow(); expect(api.configs).toHaveLength(0);
  });
  it("streams native output through completion, preserves schema/caps and disables automatic replay", async () => {
    const events = [{ type: "response.output_text.delta", delta: "Hello" }, { type: "response.completed", response: { status: "completed" } }];
    api.responses.mockResolvedValue((async function* () { yield* events; })());
    const signal = new AbortController().signal;
    const stream = await streamResponse({ model: "openai/gpt-6-astra", input: "hello", max_output_tokens: 500, text: { format: { type: "json_object" } } }, { signal, runId: "app-run" });
    const actual = []; for await (const event of stream) actual.push(event);
    expect(actual).toEqual(events);
    expect(api.responses).toHaveBeenCalledWith({ model: "gpt-6-astra", input: "hello", max_output_tokens: 500, text: { format: { type: "json_object" } }, store: false, stream: true }, { signal });
    expect(api.configs).toEqual([{ hasKey: true, maxRetries: 0 }]);
  });
  it.each([401, 402, 403, 404, 429])("returns safe failure for status %s, without another provider call", async status => {
    api.responses.mockRejectedValue(new OpenAI.APIError(status, undefined, "private", undefined));
    await expect(streamResponse({ model: "openai/gpt-6-astra", input: "hello" })).rejects.toThrow("OpenAI indisponível");
    expect(api.responses).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(safeAIError(new OpenAI.APIError(status, undefined, "private", undefined)))).not.toContain("private");
  });
  it("sanitizes failures during iteration too", async () => {
    api.responses.mockResolvedValue((async function* () { throw new Error("private transport diagnostics"); yield; })());
    const stream = await streamResponse({ model: "openai/gpt-6-astra", input: "hello" });
    await expect((async () => { for await (const _ of stream) { /* drain */ } })()).rejects.toThrow("OpenAI indisponível");
  });
  it("dynamic speech and transcription use only the native client", async () => {
    api.speech.mockResolvedValue(new Response("wave")); api.transcribe.mockResolvedValue({ text: "hello" });
    const audio = await generateSpeech({ input: "Hello", voice: "coral" });
    expect(audio.contentType).toBe("audio/wav"); expect((await audio.arrayBuffer()).byteLength).toBe(4);
    expect(api.speech).toHaveBeenCalledWith({ model: "gpt-4o-mini-tts", input: "Hello", voice: "coral", response_format: "wav" });
    expect(await transcribeAudio({ model: "openai/gpt-transcribe", file: new Blob(["recording"]), response_format: "json", language: "en" })).toEqual({ text: "hello" });
    expect(api.transcribe.mock.calls[0]?.[0].model).toBe("gpt-transcribe");
  });
});
