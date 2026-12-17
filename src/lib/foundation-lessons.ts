import { NEW_CLASSES, newLesson } from "./lessons";
import type { ComboSpec } from "./lessons/spec";
import { speechLang, type SpokenPart } from "./speech";
import type { Locale } from "./content";

/** The expanded classroom requested for A1/A2 only. Other curriculum classes keep their current journey. */
export const isFoundationTopic = (topicId: string) => {
  const classNumber = newLesson(topicId)?.classN ?? 0;
  return classNumber >= 2 && classNumber <= 7;
};

export const FOUNDATION_SENTENCE_INTRO =
  "Agora vamos completar e formar frases. Eu mostro o significado e as palavras fora de ordem. Toca nas palavras pela ordem certa. Depois ouve a frase completa e repete em voz alta no microfone.";
export const FOUNDATION_SENTENCE_RETRY =
  "A ordem ainda não está certa. Lê o significado, limpa e tenta outra vez.";
export const FOUNDATION_SENTENCE_SPEAK =
  "Muito bem. Agora ouve e diz a frase completa em inglês.";
export const FOUNDATION_CONVERSATION_INTRO =
  "Agora vamos conversar usando o que aprendeste neste tema e nos temas anteriores. Primeiro ouve a outra pessoa e diz em português o que ela disse. Depois forma a tua resposta e fala em inglês.";
export const FOUNDATION_CONVERSATION_REPLY =
  "Agora é a tua vez. Forma a resposta e diz em inglês.";

export type FoundationCombo = {
  id: string;
  en: string;
  pt: string;
  direction: ComboSpec[2];
  acceptedPt: string[];
  acceptedEn: string[];
};

export function foundationSentenceCombos(topicId: string): FoundationCombo[] {
  const spec = newLesson(topicId)?.spec;
  if (!spec || !isFoundationTopic(topicId)) return [];
  return spec.combos.map(([en, pt, direction, acceptedPt, acceptedEn], index) => ({
    id: `combo-${topicId}-${index}`,
    en,
    pt,
    direction,
    acceptedPt: [...new Set([pt, ...(acceptedPt ?? [])])],
    acceptedEn: [...new Set([en, ...(acceptedEn ?? [])])],
  }));
}

export type FoundationConversationTurn = {
  id: string;
  topicId: string;
  partnerEn: string;
  partnerPt: string;
  replyEn: string;
  replyPt: string;
  acceptedPartnerPt: string[];
  acceptedReplyEn: string[];
};

const acceptedFor = (spec: NonNullable<ReturnType<typeof newLesson>>["spec"], en: string, pt: string) => {
  const combo = spec.combos.find(([comboEn, comboPt]) => comboEn === en && comboPt === pt);
  return {
    acceptedEn: [...new Set([en, ...(combo?.[4] ?? [])])],
    acceptedPt: [...new Set([pt, ...(combo?.[3] ?? [])])],
  };
};

function conversationPairs(topicId: string): FoundationConversationTurn[] {
  const spec = newLesson(topicId)?.spec;
  if (!spec) return [];
  const turns: FoundationConversationTurn[] = [];
  for (let index = 0; index + 1 < spec.talk.length; index += 2) {
    const partner = spec.talk[index];
    const reply = spec.talk[index + 1];
    if (!partner || !reply) continue;
    const [partnerEn, partnerPt] = partner;
    const [replyEn, replyPt] = reply;
    turns.push({
      id: `${topicId}-talk-${index / 2}`,
      topicId,
      partnerEn,
      partnerPt,
      replyEn,
      replyPt,
      acceptedPartnerPt: acceptedFor(spec, partnerEn, partnerPt).acceptedPt,
      acceptedReplyEn: acceptedFor(spec, replyEn, replyPt).acceptedEn,
    });
  }
  return turns;
}

/** One recent exchange is woven into the current dialogue, so earlier learning is used rather than merely displayed. */
export function foundationConversationTurns(topicId: string): FoundationConversationTurn[] {
  if (!isFoundationTopic(topicId)) return [];
  const lessons = NEW_CLASSES.filter((spec) => spec.n >= 2 && spec.n <= 7).flatMap((spec) => spec.lessons);
  const currentIndex = lessons.findIndex((lesson) => lesson.id === topicId);
  const current = conversationPairs(topicId);
  if (currentIndex <= 0) return current;
  for (let index = currentIndex - 1; index >= 0; index--) {
    const previous = conversationPairs(lessons[index]?.id ?? "");
    const turn = previous.at(-1);
    if (turn) return [{ ...turn, id: `${topicId}-recall-${turn.id}` }, ...current];
  }
  return current;
}

/** Exact spoken inputs used by the scoped audio planner; existing lines resolve to their old Sulafat takes. */
export function foundationSpokenParts(topicId: string, locale: Locale): SpokenPart[] {
  const lang = speechLang("pt", locale);
  const parts: SpokenPart[] = [
    { text: FOUNDATION_SENTENCE_INTRO, lang },
    { text: FOUNDATION_SENTENCE_RETRY, lang },
    { text: FOUNDATION_SENTENCE_SPEAK, lang },
    { text: FOUNDATION_CONVERSATION_INTRO, lang },
    { text: FOUNDATION_CONVERSATION_REPLY, lang },
  ];
  for (const combo of foundationSentenceCombos(topicId)) {
    parts.push({ text: combo.en, lang: "en-US" }, { text: combo.pt, lang });
  }
  for (const turn of foundationConversationTurns(topicId)) {
    parts.push(
      { text: turn.partnerEn, lang: "en-US" },
      { text: turn.partnerPt, lang },
      { text: turn.replyEn, lang: "en-US" },
      { text: turn.replyPt, lang },
    );
  }
  return parts;
}
