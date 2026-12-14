import { describe, expect, it } from "vitest";
import { needsCurriculumVoices, offlinePreparationAllowed } from "@/lib/startup-load";
import { curriculumVoicesReady, loadCurriculumVoices, voiceClip } from "@/lib/voice-audio";
import additions from "@/lib/voice-pack-sulafat-additions.json";

describe("a new account opens without the heavy downloads", () => {
  it("opens sign-up and the welcome questions without waiting for lesson recordings", () => {
    expect(needsCurriculumVoices("/auth")).toBe(false);
    expect(needsCurriculumVoices("/boas-vindas")).toBe(false);
  });
  it("keeps lesson screens waiting for their recordings", () => {
    for (const path of ["/", "/licao/4.1", "/jogos", "/revisao", "/exame/3", "/dialogo/d1", "/teste-de-nivel"]) expect(needsCurriculumVoices(path)).toBe(true);
  });
  it("starts offline downloads only after the welcome questions and outside onboarding", () => {
    expect(offlinePreparationAllowed({ pathname: "/boas-vindas", hasProfile: false })).toBe(false);
    expect(offlinePreparationAllowed({ pathname: "/", hasProfile: false })).toBe(false);
    expect(offlinePreparationAllowed({ pathname: "/boas-vindas", hasProfile: true })).toBe(false);
    expect(offlinePreparationAllowed({ pathname: "/teste-de-nivel", hasProfile: true })).toBe(false);
    expect(offlinePreparationAllowed({ pathname: "/entrevista-de-nivel", hasProfile: true })).toBe(false);
    expect(offlinePreparationAllowed({ pathname: "/", hasProfile: true })).toBe(true);
    expect(offlinePreparationAllowed({ pathname: "/licao/1.1", hasProfile: true })).toBe(true);
  });
  it("finds the same Sulafat recordings once the catalog has loaded", async () => {
    await loadCurriculumVoices(); await loadCurriculumVoices();
    expect(curriculumVoicesReady()).toBe(true);
    const row = additions[0]!;
    const parts = (JSON.parse(row.key) as [string, string][]).map(([text, lang]) => ({ text, lang }));
    expect(voiceClip(parts)?.url).toBeTruthy();
  });
});
