import { describe, expect, it } from "vitest";
import { voiceClip, nativeSpeedEnglish } from "@/lib/voice-audio";

describe("Sulafat Classes 8–16 and B1/B2 listening", () => {
  it("plays the recorded exam listening line", () => {
    const parts = [{ text: "Agent: Good morning. May I see your passport, please?", lang: "en-US" }];
    expect(voiceClip(parts)?.voice).toBe("Sulafat");
    expect(nativeSpeedEnglish(parts)).toBe(true);
  });
  it("keeps Portuguese explanations recorded but not forced to native English speed", () => {
    const parts = [{ text: "Se eu fosse tu, estudava mais", lang: "pt-PT" }];
    expect(voiceClip(parts)?.voice).toBe("Sulafat");
    expect(nativeSpeedEnglish(parts)).toBe(false);
  });
});
