/**
 * Writes src/lib/audio-levels.json: for each recording file, the levels (A1, A2, B1, B2) whose lessons play it.
 * Files no lesson line reaches (guidance, games, dialogues, shared prompts) are absent: they are always downloaded.
 * Run with `bun scripts/export-audio-levels.ts` after adding recordings or lessons.
 */
import { writeFileSync } from "node:fs";
import { publicExam } from "../src/lib/level-exam-content.server";
import { LEVELS, ptOf } from "../src/lib/content";
import { CLASS_ONE_GENERIC, classOneBlocks, classOneOpeningParts, classOneQuiz, classOneShortTeaching, passageWords } from "../src/lib/class-one-lessons";
import { setVoiceScope, loadCurriculumVoices } from "../src/lib/voice-audio";
// The Sulafat catalogs load on demand in the app; scripts need them before any lookup.
await loadCurriculumVoices();
import { lessonAudioUrls, recordedSequence } from "../src/lib/audio-catalog";
import { speechLang } from "../src/lib/speech";
import { bandOf, comingSoon } from "../src/lib/level-bands";

const levels = new Map<string, Set<string>>();
const mark = (url: string, band: string) => { const set = levels.get(url) ?? new Set<string>(); set.add(band); levels.set(url, set); };
const add = (text: string, lang: string, band: string) => {
  if (!text.trim()) return;
  for (const part of [{ text, lang }, { text, lang, brisk: true }]) for (const clip of recordedSequence([part], true) ?? []) mark(clip.url, band);
};
for (const level of LEVELS.filter((item) => !comingSoon(item.n))) {
  const band = bandOf(level.n).id;
  // Class 1 plays its strict single-voice pack; the unscoped pass covers its legacy fallbacks too.
  for (const scope of level.n === 1 ? (["greetings", null] as const) : ([null] as const)) {
    setVoiceScope(scope);
    for (const topic of level.topics) for (const locale of ["mz", "br"] as const) {
      const lang = speechLang("pt", locale);
      for (const returning of [false, true]) for (const part of classOneOpeningParts(topic.id, locale, returning)) add(part.text, part.lang, band);
      for (const block of classOneBlocks(topic.id, locale)) for (const part of block.parts) add(part.text, part.lang, band);
      for (const word of topic.words) {
        add(word.en, "en-US", band); add(ptOf(word, locale), lang, band);
        const review = classOneShortTeaching(topic.id, word.id, locale);
        if (review) add(review, lang, band);
      }
      for (const [en, pt] of passageWords(topic.id)) { add(en, "en-US", band); add(pt, lang, band); }
      for (const question of classOneQuiz(topic.id, locale)) if (question.prompt) add(question.prompt, question.promptLang === "en" ? "en-US" : lang, band);
      for (const text of Object.values(CLASS_ONE_GENERIC)) if (typeof text === "string") add(text, lang, band);
    }
  }
}
setVoiceScope(null);
for (const level of [12, 16] as const) for (const passage of publicExam(level).listening) for (const line of passage.text.split("\n").filter(Boolean)) add(line, "en-US", bandOf(level).id);
// File names that state their class outright, whatever the survey reached.
for (const url of lessonAudioUrls()) {
  const name = url.split("/").pop() ?? "";
  if (/^(ava-)?class1-|^greetings-|^sulafat-[0-9a-f]{6,}/.test(name)) mark(url, "A1");
  const legacy = /^level-(\d+)-/.exec(name);
  if (legacy) mark(url, bandOf(Number(legacy[1])).id);
}
const known = new Set(lessonAudioUrls());
const output = Object.fromEntries([...levels].filter(([url]) => known.has(url)).sort(([a], [b]) => a.localeCompare(b)).map(([url, set]) => [url, [...set].sort()]));
writeFileSync(new URL("../src/lib/audio-levels.json", import.meta.url), JSON.stringify(output, null, 0).replace(/\],/g, "],\n") + "\n");
console.log(Object.keys(output).length, "of", known.size, "recordings belong to levels");
