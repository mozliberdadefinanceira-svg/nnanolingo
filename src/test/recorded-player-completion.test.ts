import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playRecordedClip } from "@/lib/recorded-player";

class TestAudio {
  static last: TestAudio | undefined;
  currentTime = 0;
  preload = "";
  defaultPlaybackRate = 1;
  playbackRate = 1;
  preservesPitch = true;
  onloadedmetadata: (() => void) | null = null;
  onplaying: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  onseeked: (() => void) | null = null;
  play = vi.fn(async () => {});
  pause = vi.fn();
  constructor() { TestAudio.last = this; }
}
beforeEach(() => { vi.useFakeTimers(); vi.stubGlobal("Audio", TestAudio); vi.stubGlobal("caches", undefined); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("uma gravação só termina com a expressão inteira", () => {
  it("recupera autoplay bloqueado com click/touchend, nunca com pointerdown", async () => {
    const stop = playRecordedClip({ url: "/audio.mp3", start: 0, end: 2 });
    const audio = TestAudio.last;
    if (!audio) throw new Error("Missing audio");
    audio.play.mockRejectedValueOnce(new DOMException("Tap needed", "NotAllowedError"));
    audio.onloadedmetadata?.();
    await Promise.resolve(); await Promise.resolve();
    document.dispatchEvent(new Event("pointerdown"));
    expect(audio.play).toHaveBeenCalledTimes(1);
    document.dispatchEvent(new Event("touchend"));
    expect(audio.play).toHaveBeenCalledTimes(2);
    stop();
    document.dispatchEvent(new Event("click"));
    expect(audio.play).toHaveBeenCalledTimes(2);
  });
  it("não considera um ficheiro interrompido como áudio ouvido", () => {
    const onEnd = vi.fn();
    const onError = vi.fn();
    playRecordedClip({ url: "/audio.mp3", start: 0, end: 2 }, { onEnd, onError });
    const audio = TestAudio.last;
    if (!audio) throw new Error("Missing audio");
    audio.onloadedmetadata?.();
    audio.onplaying?.();
    audio.currentTime = 0.2;
    audio.onended?.();
    expect(onEnd).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
  });
  it("avisa conclusão apenas após reproduzir os dois segundos da expressão", () => {
    const onEnd = vi.fn();
    playRecordedClip({ url: "/audio.mp3", start: 0, end: 2 }, { onEnd });
    const audio = TestAudio.last;
    if (!audio) throw new Error("Missing audio");
    audio.onloadedmetadata?.();
    audio.onplaying?.();
    audio.currentTime = 1;
    vi.advanceTimersByTime(20);
    expect(onEnd).not.toHaveBeenCalled();
    audio.currentTime = 2;
    audio.onended?.();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});