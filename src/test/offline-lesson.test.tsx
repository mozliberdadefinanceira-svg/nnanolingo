import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MicButton } from "@/components/Session";
import { listen, cancelSpeech } from "@/lib/speech";
import { prepareOfflineRecognition } from "@/lib/offline-recognition";

afterEach(() => { cleanup(); cancelSpeech(); vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("offline lesson capture", () => {
  it("uses on-device recognition without opening a recorder or self-scoring", async () => {
    const record = vi.fn(); const heard = vi.fn();
    let mic: Recognition | undefined;
    class Recognition {
      processLocally = false;
      onstart: (() => void) | null = null;
      onend: (() => void) | null = null;
      onresult: ((event: { results: unknown[] }) => void) | null = null;
      constructor() { mic = this; }
      start() { this.onstart?.(); }
      stop() { this.onend?.(); }
    }
    vi.stubGlobal("SpeechRecognition", Recognition);
    vi.stubGlobal("MediaRecorder", record);
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    render(<MicButton lang="en-US" onResult={heard} practice={{ text: "Hi", lang: "en-US", onDone: vi.fn() }} />);
    expect(record).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Falar" }));
    await vi.waitFor(() => expect(mic?.processLocally).toBe(true));
    await act(async () => {
      const result = Object.assign([{ transcript: "Hi" }], { isFinal: true });
      mic?.onresult?.({ results: [result] }); mic?.onend?.();
    });
    expect(heard).toHaveBeenCalledWith(["Hi"]);
    expect(record).not.toHaveBeenCalled();
  });
  it("does not count a missing offline engine as a wrong answer", async () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    vi.stubGlobal("SpeechRecognition", class {});
    const error = vi.fn();
    expect(await listen("en-US", { onError: error }).promise).toEqual([]);
    expect(error).toHaveBeenCalledWith("offline");
  });
  it("prepares downloadable local recognition packs while connected", async () => {
    const available = vi.fn(async () => "downloadable");
    const install = vi.fn(async () => true);
    vi.stubGlobal("SpeechRecognition", { available, install });
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(true);
    await prepareOfflineRecognition();
    expect(install.mock.calls).toEqual([
      [{ langs: ["en-US"], processLocally: true }],
      [{ langs: ["pt-BR"], processLocally: true }],
      [{ langs: ["pt-PT"], processLocally: true }],
    ]);
  });
});