import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { assetUrl } from "@/lib/asset-url";
import { setVoiceScope, voiceAudioUrls, voiceClip } from "@/lib/voice-audio";

const plan = JSON.parse(readFileSync("docs/validation/foundation-sulafat-plan.json", "utf8")) as { id: string; text: string; lang: string }[];

afterEach(() => setVoiceScope(null));

describe("Sulafat integral na sala das Classes 2–7", () => {
  it("resolve todas as falas do percurso expandido sem voz do aparelho nem de outra professora", () => {
    setVoiceScope("foundation");
    const missing: string[] = [];
    for (const entry of plan) {
      const clip = voiceClip([{ text: entry.text, lang: entry.lang }]);
      if (!clip?.voice.toLowerCase().includes("sulafat")) missing.push(`${entry.id}: ${entry.text} (${clip?.voice ?? "sem gravação"})`);
    }
    expect(missing).toEqual([]);
  });

  it("inclui os ficheiros novos na preparação offline", () => {
    const urls = voiceAudioUrls();
    for (const id of ["pt-pt", "pt-br", "en-us", "ele-repair"]) {
      const pointer = JSON.parse(readFileSync(`src/assets/audio/foundation-sulafat-${id}.mp3.asset.json`, "utf8")) as { url: string };
      expect(urls).toContain(assetUrl(pointer.url));
    }
  });

  it("mantém os escopos antigos fora desta sala", () => {
    setVoiceScope("greetings");
    expect(voiceClip([{ text: "Hello", lang: "en-US" }])?.voice).toContain("Sulafat");
    setVoiceScope(null);
    expect(voiceClip([{ text: "Hello", lang: "en-US" }])).toBeTruthy();
  });
});
