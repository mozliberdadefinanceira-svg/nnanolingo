import { readFileSync, writeFileSync } from "node:fs";
import { publicExam } from "../src/lib/level-exam-content.server";
import { audioKey } from "../src/lib/audio-key";
import { LEVELS, ptOf } from "../src/lib/content";
import { CLASS_ONE_GENERIC, classOneBlocks, classOneOpeningParts, classOneQuiz, classOneShortTeaching, passageWords } from "../src/lib/class-one-lessons";
import { CLASS_ONE_AUTO_PRACTICE_PROMPT, CLASS_ONE_AUDIO_QUIZ_START, CLASS_ONE_AUDIO_REVIEW_START } from "../src/lib/class-one-experience";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "../src/lib/greetings-lesson";
import { setVoiceScope, voiceClip, loadCurriculumVoices } from "../src/lib/voice-audio";
// The Sulafat catalogs load on demand in the app; scripts need them before any lookup.
await loadCurriculumVoices();
import { speechLang } from "../src/lib/speech";

// Planning only: never activates an incomplete pack or changes curriculum content.
setVoiceScope("greetings");
type Entry = { text: string; lang: string; keys: string[]; topics: string[]; existingUrl?: string; existingKey?: string };
const entries = new Map<string, Entry>();
const add = (text: string, lang: string, topic: string) => {
  if (!text.trim()) return;
  const identity = `${lang.startsWith("pt") ? "pt" : "en"}\0${text}`;
  const key = audioKey([{ text, lang }]);
  const existing = voiceClip([{ text, lang }]);
  const entry = entries.get(identity) ?? { text, lang, keys: [], topics: [] };
  if (!entry.keys.includes(key)) entry.keys.push(key);
  if (!entry.topics.includes(topic)) entry.topics.push(topic);
  if (existing?.voice.toLowerCase().includes("sulafat")) { entry.existingUrl = existing.url; entry.existingKey = existing.key; }
  entries.set(identity, entry);
};
// Defaults keep the approved Classes 2–7 plan; SULAFAT_FROM/TO/PREFIX/EXCLUDE/EXAMS extend the same survey to later ranges.
const from = Number(process.env["SULAFAT_FROM"] ?? 2);
const to = Number(process.env["SULAFAT_TO"] ?? 7);
const prefix = process.env["SULAFAT_PREFIX"] ?? "sulafat-c2-c7";
const recorded = new Set<string>(process.env["SULAFAT_EXCLUDE"] ? (JSON.parse(readFileSync(process.env["SULAFAT_EXCLUDE"], "utf8")) as Entry[]).map(entry => `${entry.lang.startsWith("pt") ? "pt" : "en"}\0${entry.text}`) : []);
const levels = LEVELS.filter(level => level.n >= from && level.n <= to);
for (const level of levels) for (const topic of level.topics) for (const locale of ["mz", "br"] as const) {
  const lang = speechLang("pt", locale);
  for (const returning of [false, true]) for (const part of classOneOpeningParts(topic.id, locale, returning)) add(part.text, part.lang, topic.id);
  for (const block of classOneBlocks(topic.id, locale)) for (const part of block.parts) add(part.text, part.lang, topic.id);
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
if (process.env["SULAFAT_EXAMS"]) for (const level of [12, 16] as const) for (const passage of publicExam(level).listening) for (const line of passage.text.split("\n").filter(Boolean)) add(line, "en-US", `exam-${level}`);
setVoiceScope(null);
for (const identity of recorded) entries.delete(identity);
const plan = [...entries.values()].map((entry, index) => ({ id: `${prefix}-${String(index + 1).padStart(5, "0")}`, ...entry }));
const output = process.argv[2] ?? "/tmp/sulafat-classes-two-seven-plan.json";
const alreadyRecorded = recorded.size;
writeFileSync(output, JSON.stringify(plan, null, 2));
const missing = plan.filter(entry => !entry.existingUrl);
const words = missing.reduce((sum, entry) => sum + entry.text.split(/\s+/).length, 0);
console.log(JSON.stringify({ classes: levels.map(level => ({ class: level.n, lessons: level.topics.length })), total: plan.length, reusable: plan.length - missing.length, newRecordings: missing.length, excludedAsAlreadyRecorded: alreadyRecorded, characters: missing.reduce((sum, entry) => sum + entry.text.length, 0), words, estimatedMinutesAt130Wpm: Math.ceil(words / 130), output }, null, 2));