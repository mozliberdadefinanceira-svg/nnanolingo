import { i, type ItemSpec, type LessonSpec, type ComboSpec } from "./spec";

/** Every row is curated English / Portuguese / use note / optional example pair. */
export type Row = [string, string, string, string?, string?];
export function rows(data: Row[], emoji: string): ItemSpec[] {
  return data.map(([en, pt, use, exEn, exPt]) => {
    // Portuguese drops the subject pronoun freely: "Eu fui" and "Fui" are the same answer.
    const bare = pt.replace(/^(Eu|Tu|Você|Ele|Ela|Nós|Eles|Elas|Vocês) /, "");
    return i(en, pt, use, [emoji], { ...(bare !== pt ? { alt: [bare] } : {}), ...(exEn && exPt ? { ex: [exEn, exPt] as [string, string] } : {}) });
  });
}
/** Authoring shorthand, not runtime-generated lesson text. */
export function lesson(id: string, title: string, emoji: string, intro: string, data: Row[], combos: ComboSpec[], talk?: [string, string][]): LessonSpec {
  return { id, title, emoji, intro, items: rows(data, emoji), combos, talk: talk ?? combos.map(([en, pt]) => [en, pt]) };
}
/** Six vocabulary items, with individually authored meanings; the worked sentence is already-known grammar. */
export function vocabulary(id: string, title: string, emoji: string, words: [string, string][], example: [string, string], second: [string, string], note = ""): LessonSpec {
  return lesson(id, title, emoji, `Vais aprender ${title.toLowerCase()}. ${note}`, words.map(([en, pt]) => [en, pt, `${en} quer dizer ${pt.toLowerCase()}.`] as Row), [[...example, "en-pt"], [...second, "pt-en"]]);
}
