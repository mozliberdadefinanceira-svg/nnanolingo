import { describe, expect, it } from "vitest";
import { phrasePauses, LANG_SWITCH_PAUSE_MS, SENTENCE_PAUSE_MS, COMMA_PAUSE_MS } from "@/lib/speech";

describe("teacher pauses", () => {
  it("pauses before and after an English word and breathes between phrases", () => {
    const out = phrasePauses([
      { text: "E se encontrares alguém, é só dizer.", lang: "pt-BR" },
      { text: "Hello", lang: "en-US" },
      { text: "Significa olá.", lang: "pt-BR" },
    ], true);
    expect(out.map(p => p.text)).toEqual(["E se encontrares alguém,", "é só dizer.", "Hello", "Significa olá."]);
    expect(out.map(p => p.pauseAfter)).toEqual([COMMA_PAUSE_MS, LANG_SWITCH_PAUSE_MS, LANG_SWITCH_PAUSE_MS, 0]);
    expect(LANG_SWITCH_PAUSE_MS).toBeGreaterThan(SENTENCE_PAUSE_MS);
  });
});
