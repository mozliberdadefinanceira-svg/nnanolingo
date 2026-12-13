import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cancelSpeech, speakSequence } from "@/lib/speech";
import { setVoiceScope } from "@/lib/voice-audio";
const player = vi.hoisted(() => ({ play: vi.fn() }));
vi.mock("@/lib/recorded-player", () => ({ playRecordedClip: player.play, pauseRecordedPlayback: vi.fn(), resumeRecordedPlayback: vi.fn() }));
beforeEach(() => { (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ = false; });
afterEach(() => { cancelSpeech(); setVoiceScope(null); vi.unstubAllGlobals(); vi.clearAllMocks(); (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ = true; });
describe("mixed recorded/new teaching", () => {
  it("plays existing vocabulary audio before reporting the unavailable new explanation", async () => {
    vi.stubGlobal("Audio", class {});
    player.play.mockImplementation((_clip, callbacks) => { queueMicrotask(() => callbacks.onEnd?.()); return () => {}; });
    const error = vi.fn();
    speakSequence([{ text: "House", lang: "en-US" }, { text: "This entirely new explanation is not recorded xyz", lang: "pt-BR" }], { onError: error });
    await vi.waitFor(() => expect(error).toHaveBeenCalledOnce());
    expect(player.play).toHaveBeenCalledOnce();
    expect(player.play.mock.calls[0]?.[0]).toEqual(expect.objectContaining({ url: expect.stringContaining("/__l5e/assets-v1/") }));
  });
  it("cancels the remaining parts after a recording has started", async () => {
    vi.stubGlobal("Audio", class {});
    let finish: (() => void) | undefined;
    const stopped = vi.fn(); player.play.mockImplementation((_clip, callbacks) => { finish = callbacks.onEnd; return stopped; });
    const error = vi.fn();
    const stop = speakSequence([{ text: "House", lang: "en-US" }, { text: "Another unavailable new line xyz", lang: "pt-BR" }], { onError: error });
    stop(); finish?.(); await Promise.resolve();
    expect(stopped).toHaveBeenCalled(); expect(error).not.toHaveBeenCalled();
  });
});
