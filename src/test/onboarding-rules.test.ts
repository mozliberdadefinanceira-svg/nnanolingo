import { describe, expect, it, vi } from "vitest";
import { guessCountry } from "@/lib/account";
import { welcomeDestination } from "@/lib/welcome";
import { placementStep, PLACEMENT_MAX_QUESTIONS } from "@/lib/placement";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn(() => new Promise(() => {})) } }));
import { signupCampaignMetadata } from "@/lib/campaign-attribution";

describe("entrada compacta e avaliação inicial", () => {
  it.each([["Africa/Maputo", "MZ"], ["Africa/Luanda", "AO"], ["Europe/Lisbon", "PT"], ["America/Sao_Paulo", "BR"], ["Asia/Dili", "TL"]])("pré-seleciona %s sem um passo de bandeiras", (zone, expected) => {
    expect(guessCountry(zone, "pt")).toBe(expected);
  });
  it("usa a região de Portugal antes do idioma brasileiro", () => expect(guessCountry("Europe/Lisbon", "pt-BR")).toBe("PT"));
  it("usa pt-BR quando o fuso não é reconhecido", () => expect(guessCountry("UTC", "pt-BR")).toBe("BR"));
  it("mantém Moçambique como fallback", () => expect(guessCountry(undefined, undefined)).toBe("MZ"));
  it.each([["zero", "/"], ["pouco", "/teste-de-nivel"], ["basico", "/teste-de-nivel"], ["conversa", "/entrevista-de-nivel"]] as const)("encaminha %s para %s", (level, path) => expect(welcomeDestination(level)).toBe(path));
  it("a recolha da visita nunca atrasa a criação de conta", async () => {
    vi.useFakeTimers();
    try {
      expect((await signupCampaignMetadata()).campaign_visit).toMatch(/^[\da-f-]{36}$/i);

    } finally { vi.useRealTimers(); }
  });
  it("o limite do teste não coloca acima de uma classe já falhada", () => {
    const answers = [{ level: 3, ok: false }, { level: 3, ok: false }, ...Array.from({ length: PLACEMENT_MAX_QUESTIONS - 2 }, () => ({ level: 5, ok: true }))];
    expect(placementStep({ start: 2, answers })).toEqual({ done: true, result: 3 });
  });
});
