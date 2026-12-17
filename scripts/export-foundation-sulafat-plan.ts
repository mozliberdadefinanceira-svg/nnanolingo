import { writeFileSync } from "node:fs";
import { audioKey } from "../src/lib/audio-key";
import { LEVELS, ptOf } from "../src/lib/content";
import { CLASS_ONE_GENERIC, classOneBlocks, classOneOpeningParts, classOneQuiz, classOneShortTeaching, passageWords } from "../src/lib/class-one-lessons";
import { CLASS_ONE_AUTO_PRACTICE_PROMPT, CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUDIO_REVIEW_START } from "../src/lib/class-one-experience";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "../src/lib/greetings-lesson";
import { foundationSpokenParts } from "../src/lib/foundation-lessons";
import { loadCurriculumVoices, setVoiceScope, voiceClip } from "../src/lib/voice-audio";
import { speechLang } from "../src/lib/speech";

await loadCurriculumVoices();
// Reuse is checked against the real curriculum catalog, not the unrelated Class 1-only scope.
setVoiceScope(null);
type Entry = { text: string; lang: string; keys: string[]; topics: string[]; existingUrl?: string; existingKey?: string; existingVoice?: string };
const entries = new Map<string, Entry>();
const add = (text: string, lang: string, topic: string) => {
  if (!text.trim()) return;
  const identity = `${lang.startsWith("pt") ? "pt" : "en"}\0${text}`;
  const key = audioKey([{ text, lang }]);
  const existing = voiceClip([{ text, lang }]);
  const entry = entries.get(identity) ?? { text, lang, keys: [], topics: [] };
  if (!entry.keys.includes(key)) entry.keys.push(key);
  if (!entry.topics.includes(topic)) entry.topics.push(topic);
  if (existing) {
    entry.existingVoice = existing.voice;
    if (existing.voice.toLowerCase().includes("sulafat")) {
      entry.existingUrl = existing.url;
      entry.existingKey = existing.key;
    }
  }
  entries.set(identity, entry);
};

const levels = LEVELS.filter((level) => level.n >= 2 && level.n <= 7);
for (const level of levels) for (const topic of level.topics) for (const locale of ["mz", "br"] as const) {
  const lang = speechLang("pt", locale);
  for (const returning of [false, true]) for (const part of classOneOpeningParts(topic.id, locale, returning)) add(part.text, part.lang, topic.id);
  for (const block of classOneBlocks(topic.id, locale)) for (const part of block.parts) add(part.text, part.lang, topic.id);
  for (const part of foundationSpokenParts(topic.id, locale)) add(part.text, part.lang, topic.id);
  for (const word of topic.words) {
    add(word.en, "en-US", topic.id);
    add(ptOf(word, locale), lang, topic.id);
    const review = classOneShortTeaching(topic.id, word.id, locale);
    if (review) add(review, lang, topic.id);
  }
  for (const [en, pt] of passageWords(topic.id)) { add(en, "en-US", topic.id); add(pt, lang, topic.id); }
  for (const question of classOneQuiz(topic.id, locale)) if (question.prompt) add(question.prompt, question.promptLang === "en" ? "en-US" : lang, topic.id);
  for (const text of [CLASS_ONE_GENERIC.teachingStart, CLASS_ONE_GENERIC.correct, CLASS_ONE_GENERIC.wrongPractice, CLASS_ONE_GENERIC.wrongQuiz, CLASS_ONE_GENERIC.failed, CLASS_ONE_GENERIC.passed, CLASS_ONE_AUTO_PRACTICE_PROMPT, CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUDIO_REVIEW_START, GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN]) add(text, lang, topic.id);
}

const plan = [...entries.values()].map((entry, index) => ({ id: `foundation-${String(index + 1).padStart(5, "0")}`, ...entry }));
const output = process.argv[2] ?? "docs/validation/foundation-sulafat-plan.json";
writeFileSync(output, JSON.stringify(plan, null, 2));
const missing = plan.filter((entry) => !entry.existingUrl);
const nonSulafat = plan.filter((entry) => entry.existingVoice && !entry.existingUrl);
console.log(JSON.stringify({
  themes: levels.reduce((sum, level) => sum + level.topics.length, 0),
  totalUniqueLines: plan.length,
  reusableSulafat: plan.length - missing.length,
  newSulafatLines: missing.length,
  nonSulafatRecordingsToReplace: nonSulafat.length,
  characters: missing.reduce((sum, entry) => sum + entry.text.length, 0),
  words: missing.reduce((sum, entry) => sum + entry.text.split(/\s+/).length, 0),
  missing: missing.map((entry) => ({ id: entry.id, lang: entry.lang, text: entry.text, previousVoice: entry.existingVoice })),
  output,
}, null, 2));
