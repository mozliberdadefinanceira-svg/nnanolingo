import type { Word } from "../content";
import type { Progress } from "../progress";
import { passageId, passageKey, type PassageWord } from "./catalog";

export type PassageEntry = { en: string; pt: string; icon: string; encounters: string[] };
export type PassageBank = Record<string, PassageEntry>;
export function mergePassageBanks(a: PassageBank = {}, b: PassageBank = {}): PassageBank {
  const out: PassageBank = { ...b };
  for (const [key, entry] of Object.entries(a)) {
    out[key] = { ...entry, encounters: [...new Set([...entry.encounters, ...(b[key]?.encounters ?? [])])].sort() };
  }
  return out;
}
/** One observed context per day, not one count per tap/re-render. No XP, answers or grades. */
export function encounterPassage(progress: Progress, word: PassageWord, context: string, day: string): Progress {
  const key = passageKey(word.en);
  const id = passageId(word.en);
  const event = `${day}:${context}`;
  const previous = progress.passageBank?.[key];
  if (previous?.encounters.includes(event)) return progress;
  const entry: PassageEntry = { ...word, encounters: [...(previous?.encounters ?? []), event] };
  return { ...progress, passageBank: { ...progress.passageBank, [key]: entry }, words: {
    ...progress.words,
    // Soft review tomorrow; simply seeing a word is not a correct answer.
    [id]: progress.words[id] ?? { correct: 0, wrong: 0, streak: 0, status: "yellow", box: 0, due: new Date(Date.parse(`${day}T00:00:00Z`) + 864e5).toISOString().slice(0, 10) },
  } };
}
export const passageBankWords = (progress: Pick<Progress, "passageBank">): Word[] => Object.values(progress.passageBank ?? {}).map((word) => ({ id: passageId(word.en), en: word.en, pt: word.pt, alt: [], note: "Palavra de passagem: revisão livre, sem avaliação da aula." }));
