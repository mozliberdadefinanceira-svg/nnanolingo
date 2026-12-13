import type { Level, Topic, Word } from "../content";

/**
 * Compact authoring format for Classes 2–24 (curriculum v6). Each lesson follows the approved
 * Class 1 classroom: explanation, meaning, American pronunciation, spoken repetition, two-way
 * exercise and an unaided 85% quiz. At most six new items per lesson; passage words never count.
 */
export type ItemSpec = {
  en: string;
  pt: string;
  /** Brazilian wording when it differs (MZ / BR variants). */
  br?: string;
  /** Extra accepted Portuguese answers (written normally; matching ignores accents). */
  alt?: string[];
  /** Extra accepted English answers. */
  altEn?: string[];
  /** Short Portuguese explanation of when and how to use it. */
  use: string;
  /** Example sentence in English and Portuguese. */
  ex?: [string, string];
  icons: string[];
  /** Pronunciation note and reading aid for items that challenge Portuguese speakers. */
  say?: [string, string];
};
export type ComboSpec = [en: string, pt: string, direction: "en-pt" | "pt-en", acceptedPt?: string[] | undefined, acceptedEn?: string[] | undefined];
export type LessonSpec = {
  id: string;
  title: string;
  emoji: string;
  intro: string;
  items: ItemSpec[];
  /** Palavras de passagem: frequent words met in the examples, shown with meaning, never assessed. */
  passage?: [en: string, pt: string][];
  combos: ComboSpec[];
  /** Short dialogue using only what the learner knows. */
  talk: [en: string, pt: string][];
  homework?: string;
};
export type ClassSpec = { n: number; stage: string; title: string; goal: string; lessons: LessonSpec[] };

export const slug = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "Quarto, divisão (MZ)" also accepts "quarto" and "divisão" on their own. */
export const meanings = (pt: string) =>
  pt.replace(/\([^)]*\)/g, "").split(/[,/;]| ou /).map((part) => part.trim()).filter(Boolean);

/** Stable per-lesson id ("c3-10-how-old-are-you"), so a phrase revisited in a later lesson keeps separate progress. */
export const itemId = (lessonId: string, en: string) => `c${lessonId.replace(".", "-")}-${slug(en)}`;

export function itemWord(lessonId: string, item: ItemSpec): Word {
  const alt = [...new Set([...meanings(item.pt), ...(item.br ? meanings(item.br) : []), ...(item.alt ?? [])])];
  const word: Word = { id: itemId(lessonId, item.en), en: item.en, pt: item.pt, alt, note: item.use };
  if (item.br) word.br = item.br;
  if (item.altEn?.length) word.altEn = item.altEn;
  return word;
}

export function lessonTopic(lesson: LessonSpec): Topic {
  const topic: Topic = {
    id: lesson.id,
    title: lesson.title,
    emoji: lesson.emoji,
    words: lesson.items.map((item) => itemWord(lesson.id, item)),
    combos: lesson.combos.map(([en, pt, , acceptedPt]) => ({
      id: `combo-${lesson.id}-${slug(en)}`,
      en,
      pt,
      alt: acceptedPt ?? [],
      combo: true,
    })),
  };
  if (lesson.homework) topic.homework = lesson.homework;
  return topic;
}

export const classLevel = (spec: ClassSpec): Level => ({
  n: spec.n,
  stage: spec.stage,
  title: spec.title,
  goal: spec.goal,
  topics: spec.lessons.map(lessonTopic),
});

/** Item shorthand: i("House", "Casa", "Usa…", ["🏠"], { ex: [...] }). */
export const i = (en: string, pt: string, use: string, icons: string[], extra: Partial<ItemSpec> = {}): ItemSpec => ({
  en, pt, use, icons, ...extra,
});
