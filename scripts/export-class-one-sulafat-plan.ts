import { writeFileSync } from "node:fs";
import { audioKey, type AudioKeyPart } from "../src/lib/audio-key";
import {
  CLASS_ONE_GENERIC,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneShortTeaching,
  classOneTopics,
} from "../src/lib/class-one-lessons";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "../src/lib/greetings-lesson";
import { setVoiceScope, voiceClip, loadCurriculumVoices } from "../src/lib/voice-audio";
// The Sulafat catalogs load on demand in the app; scripts need them before any lookup.
await loadCurriculumVoices();
import { speechLang, type SpokenPart } from "../src/lib/speech";
import { ptOf } from "../src/lib/content";
import { CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUDIO_REVIEW_START, CLASS_ONE_AUTO_PRACTICE_PROMPT, SULAFAT_READY_TOPICS } from "../src/lib/class-one-experience";

// Planning evaluates the future enhanced scripts without enabling incomplete themes in the running app.
for (const topic of classOneTopics()) SULAFAT_READY_TOPICS.add(topic.id);
setVoiceScope("greetings");
const missing = new Map<string, AudioKeyPart>();
const add = (part: SpokenPart) => {
  const item: AudioKeyPart = { text: part.text, lang: part.lang };
  if (!item.text.trim()) return;
  if (!voiceClip([item])) missing.set(audioKey([item]), item);
};

for (const topic of classOneTopics()) {
  for (const locale of ["mz", "br"] as const) {
    for (const returning of [false, true]) {
      classOneOpeningParts(topic.id, locale, returning).forEach(add);
    }
    for (const block of classOneBlocks(topic.id, locale)) block.parts.forEach(add);
    for (const word of topic.words) {
      // The second exercise and a failed guided-practice turn speak these outside the teaching blocks.
      add({ text: ptOf(word, locale), lang: speechLang("pt", locale) });
      const shortReview = classOneShortTeaching(topic.id, word.id, locale);
      if (shortReview) add({ text: shortReview, lang: speechLang("pt", locale) });
    }
    for (const question of classOneQuiz(topic.id, locale)) {
      if (question.kind === "translate") {
        add({
          text: question.prompt ?? "",
          lang: question.promptLang === "en" ? "en-US" : speechLang("pt", locale),
        });
      }
    }
  }
}

for (const lang of ["pt-PT", "pt-BR"]) {
  Object.values(CLASS_ONE_GENERIC).forEach((text) => add({ text, lang }));
  add({ text: CLASS_ONE_AUTO_PRACTICE_PROMPT, lang });
  add({ text: CLASS_ONE_AUDIO_QUIZ_START, lang });
  add({ text: CLASS_ONE_AUDIO_REVIEW_START, lang });
  add({ text: GREETINGS_EXERCISE_EN_PT, lang });
  add({ text: GREETINGS_EXERCISE_PT_EN, lang });
}

const output = process.argv[2] ?? "/tmp/class-one-sulafat-plan.json";
const plan = [...missing.values()].map((part, index) => ({
  id: `class1-${String(index + 1).padStart(3, "0")}`,
  key: audioKey([part]),
  ...part,
}));
writeFileSync(output, JSON.stringify(plan, null, 2));
console.log(`Exported ${plan.length} missing Sulafat clips to ${output}`);
console.log(`Portuguese: ${plan.filter((item) => item.lang.startsWith("pt")).length}; English: ${plan.filter((item) => item.lang.startsWith("en")).length}`);
console.log(`Characters: ${plan.reduce((total, item) => total + item.text.length, 0)}`);
