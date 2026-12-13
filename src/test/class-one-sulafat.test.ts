import { afterEach, describe, expect, it } from "vitest";
import { recordedClip, recordedSequence } from "@/lib/audio-catalog";
import { audioKey } from "@/lib/audio-key";
import {
  CLASS_ONE_GENERIC,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneShortTeaching,
  classOneTopics,
} from "@/lib/class-one-lessons";
import { CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUTO_PRACTICE_PROMPT } from "@/lib/class-one-experience";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "@/lib/greetings-lesson";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";
import { speechLang, type SpokenPart } from "@/lib/speech";
import { ptOf } from "@/lib/content";

afterEach(() => setVoiceScope(null));

describe("voz Sulafat do início ao fim da Classe 1", () => {
  it("tem uma gravação própria para cada fala dos temas com pacote completo e das duas variantes de português", () => {
    setVoiceScope("greetings");
    const checked = new Set<string>();
    const check = (part: SpokenPart) => {
      const key = audioKey([part]);
      if (checked.has(key)) return;
      checked.add(key);
      expect(voiceClip([part])?.voice, `${part.lang}: ${part.text}`).toBe("Sulafat");
      expect(recordedSequence([part], true), `${part.lang}: ${part.text}`).toBeDefined();
    };

    for (const topic of classOneTopics()) {
      for (const locale of ["mz", "br"] as const) {
        for (const returning of [false, true]) classOneOpeningParts(topic.id, locale, returning).forEach(check);
        for (const block of classOneBlocks(topic.id, locale)) block.parts.forEach(check);
        for (const word of topic.words) {
          check({ text: ptOf(word, locale), lang: speechLang("pt", locale) });
          const shortReview = classOneShortTeaching(topic.id, word.id, locale);
          if (shortReview) check({ text: shortReview, lang: speechLang("pt", locale) });
        }
        for (const question of classOneQuiz(topic.id, locale)) {
          if (question.kind === "translate") check({
            text: question.prompt ?? "",
            lang: question.promptLang === "en" ? "en-US" : speechLang("pt", locale),
          });
        }
      }
    }
    for (const lang of ["pt-PT", "pt-BR"]) {
      (["teachingStart", "practiceStart", "practicePrompt", "correct", "wrongPractice", "wrongQuiz", "failed", "passed"] as const)
        .forEach((key) => check({ text: CLASS_ONE_GENERIC[key], lang }));
      check({ text: CLASS_ONE_AUTO_PRACTICE_PROMPT, lang });
      check({ text: CLASS_ONE_AUDIO_QUIZ_START, lang });
      check({ text: GREETINGS_EXERCISE_EN_PT, lang });
      check({ text: GREETINGS_EXERCISE_PT_EN, lang });
    }
    expect(checked.size).toBeGreaterThan(120);
  });

  it("explica a abertura automática sem mandar clicar no microfone", () => {
    expect(CLASS_ONE_AUTO_PRACTICE_PROMPT).toBe("Escuta e repete depois de mim. O microfone abre automaticamente.");
    expect(CLASS_ONE_AUTO_PRACTICE_PROMPT).not.toMatch(/toca|clica/i);
  });

  it("não deixa a Classe 1 cair para Ava ou para a voz do navegador", () => {
    setVoiceScope("greetings");
    expect(recordedClip([{ text: "Uma frase que não existe na Classe 1", lang: "pt-PT" }], true)).toBeUndefined();
    expect(voiceClip([{ text: "Goodbye", lang: "en-US" }])?.voice).toBe("Sulafat");
  });
});
