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
