import { afterEach, describe, expect, it, vi } from "vitest";
import { listen } from "@/lib/speech";
import { greetingsAutoMic, setGreetingsAutoMic } from "@/lib/greetings-auto-mic";

describe("Greetings microphone", () => {
  afterEach(() => { vi.useRealTimers(); delete (window as any).SpeechRecognition; });

  it("opens the microphone automatically by default and remembers when it is turned off", () => {
    localStorage.removeItem("nanolingo:greetings-auto-mic");
    expect(greetingsAutoMic()).toBe(true);
    setGreetingsAutoMic(false);
    expect(greetingsAutoMic()).toBe(false);
    setGreetingsAutoMic(true);
  });

  it("drops a recogniser whose microphone never opens, so a fresh one can retry", async () => {
    vi.useFakeTimers();
    class DeadRecognition { lang = ""; continuous = false; interimResults = false; maxAlternatives = 1;
      onstart?: () => void; onend?: () => void; onerror?: (e: unknown) => void;
      start() { this.onstart?.(); } stop() {} abort() { /* engine hung: never ends */ } }
    (window as any).SpeechRecognition = DeadRecognition;
    const onError = vi.fn();
    const run = listen("en-US", { onError });
    await vi.advanceTimersByTimeAsync(5500);
    await expect(run.promise).resolves.toEqual([]);
    expect(onError).toHaveBeenCalledWith("other");
  });
});

describe("microphone only says 'speak now' when it is really recording", () => {
  it("waits for the hardware to open, with a short fallback for engines that never report it", async () => {
    vi.useFakeTimers();
    const { listen, AUDIO_OPEN_FALLBACK_MS } = await import("@/lib/speech");
    let engine: { onstart?: () => void; onaudiostart?: () => void; onend?: () => void } | undefined;
    class Rec { constructor() { engine = this as never; } start() { (this as { onstart?: () => void }).onstart?.(); } stop() { (this as { onend?: () => void }).onend?.(); } abort() {} }
    vi.stubGlobal("SpeechRecognition", Rec); vi.stubGlobal("webkitSpeechRecognition", Rec);
    const ready: boolean[] = [];
    const first = listen("en-US", { onReady: (value) => ready.push(value) });
    expect(ready).not.toContain(true);
    engine?.onaudiostart?.();
    expect(ready.at(-1)).toBe(true);
    first.stop(); await first.promise;
    ready.length = 0;
    const second = listen("en-US", { onReady: (value) => ready.push(value) });
    await vi.advanceTimersByTimeAsync(AUDIO_OPEN_FALLBACK_MS - 100);
    expect(ready).not.toContain(true);
    await vi.advanceTimersByTimeAsync(200);
    expect(ready.at(-1)).toBe(true);
    second.stop(); await second.promise;
    vi.useRealTimers(); vi.unstubAllGlobals();
  });
});
