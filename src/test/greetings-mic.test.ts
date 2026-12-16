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
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  type Engine = { onstart?: () => void; onaudiostart?: () => void; onsoundstart?: () => void; onend?: () => void };
  function engineStub() {
    const box: { engine?: Engine } = {};
    class Rec { constructor() { box.engine = this as never; } start() { (this as Engine).onstart?.(); } stop() { (this as Engine).onend?.(); } abort() {} }
    vi.stubGlobal("SpeechRecognition", Rec); vi.stubGlobal("webkitSpeechRecognition", Rec);
    return box;
  }

  it("never says 'speak now' on a timer: only when the hardware opens or sound is heard", async () => {
    vi.useFakeTimers();
    const box = engineStub();
    const ready: boolean[] = [];
    const first = listen("en-US", { onReady: (value) => ready.push(value) });
    await vi.advanceTimersByTimeAsync(3000);
    expect(ready).not.toContain(true);
    box.engine?.onaudiostart?.();
    expect(ready.at(-1)).toBe(true);
    first.stop(); await first.promise;
    ready.length = 0;
    const second = listen("en-US", { onReady: (value) => ready.push(value) });
    await vi.advanceTimersByTimeAsync(3000);
    expect(ready).not.toContain(true);
    box.engine?.onsoundstart?.();
    expect(ready.at(-1)).toBe(true);
    second.stop(); await second.promise;
  });

  it("gives a phone longer to open the microphone before dropping the recogniser", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", { userAgent: "Mozilla/5.0 (Linux; Android 13) Mobile", onLine: true });
    const box = engineStub();
    const onError = vi.fn(); const ready: boolean[] = [];
    const run = listen("en-US", { onError, onReady: (value) => ready.push(value) });
    await vi.advanceTimersByTimeAsync(5500);
    expect(onError).not.toHaveBeenCalled();
    box.engine?.onaudiostart?.();
    expect(ready.at(-1)).toBe(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(onError).not.toHaveBeenCalled();
    run.stop(); await run.promise;
  });

  it("holds offline downloads while the microphone is in use", async () => {
    const { acquireMicrophone, whenMicrophoneIdle } = await import("@/lib/microphone");
    const release = acquireMicrophone();
    let resumed = false;
    const waiting = whenMicrophoneIdle().then(() => { resumed = true; });
    await Promise.resolve();
    expect(resumed).toBe(false);
    release(); await waiting;
    expect(resumed).toBe(true);
  });
});
