import { describe, expect, it } from "vitest";
import { sentenceOrderMatches, sentenceWordBank } from "@/components/SentenceOrder";
import { classOneBlocks } from "@/lib/class-one-lessons";
import { LEVELS } from "@/lib/content";
import {
  foundationConversationTurns,
  foundationSentenceCombos,
  isFoundationTopic,
} from "@/lib/foundation-lessons";
import { newLesson } from "@/lib/lessons";

const foundationTopics = LEVELS.filter((level) => level.n >= 2 && level.n <= 7).flatMap((level) => level.topics);

describe("sala completa das Classes 2–7", () => {
  it("delimita a expansão a A1/A2 e não inclui a Classe 1 nem B1–C2", () => {
    expect(foundationTopics).toHaveLength(148);
    for (const topic of foundationTopics) expect(isFoundationTopic(topic.id)).toBe(true);
    for (const id of ["1.1", "1.10", "8.1", "12.14", "13.1", "16.10", "17.1", "24.1"]) {
      expect(isFoundationTopic(id)).toBe(false);
    }
  });

  it("dá pronúncia, guia de leitura e tempo sem microfone a todos os 742 itens", () => {
    let items = 0;
    for (const topic of foundationTopics) {
      const blocks = classOneBlocks(topic.id, "mz");
      for (const word of topic.words) {
        items++;
        const pronunciation = blocks.find((block) => block.id === `pronounce-${word.id}`);
        expect(pronunciation?.repeat?.expression).toBe(word.en);
        expect(pronunciation?.repeat?.reading).toBeTruthy();
        expect(pronunciation?.repeat?.seconds).toBeGreaterThanOrEqual(5);
        expect(pronunciation?.parts.some((part) => part.lang === "en-US" && part.text === word.en)).toBe(true);
      }
    }
    expect(items).toBe(742);
  });

  it("usa as frases oficiais, sem criar matéria ou mudar as respostas aceites", () => {
    for (const topic of foundationTopics) {
      const spec = newLesson(topic.id)?.spec;
      const combos = foundationSentenceCombos(topic.id);
      expect(combos.map((combo) => [combo.en, combo.pt, combo.direction])).toEqual(spec?.combos.map(([en, pt, direction]) => [en, pt, direction]));
      combos.forEach((combo, index) => {
        expect(combo.acceptedPt).toEqual(expect.arrayContaining([combo.pt, ...(spec?.combos[index]?.[3] ?? [])]));
        expect(combo.acceptedEn).toEqual(expect.arrayContaining([combo.en, ...(spec?.combos[index]?.[4] ?? [])]));
      });
    }
  });

  it("faz uma conversa participada com o tema atual e uma conversa anterior", () => {
    expect(foundationConversationTurns("2.1").every((turn) => turn.topicId === "2.1")).toBe(true);
    const turns = foundationConversationTurns("2.2");
    expect(turns[0]?.topicId).toBe("2.1");
    expect(turns.slice(1).every((turn) => turn.topicId === "2.2")).toBe(true);
    for (const topic of foundationTopics) for (const turn of foundationConversationTurns(topic.id)) {
      const source = newLesson(turn.topicId)?.spec;
      expect(source?.talk).toContainEqual([turn.partnerEn, turn.partnerPt]);
      expect(source?.talk).toContainEqual([turn.replyEn, turn.replyPt]);
    }
  });
});

describe("ordenação de frases", () => {
  it("apresenta as palavras fora de ordem sem perder nenhuma", () => {
    const bank = sentenceWordBank("This is a house");
    expect(bank).not.toEqual(["This", "is", "a", "house"]);
    expect([...bank].sort()).toEqual(["This", "is", "a", "house"].sort());
  });

  it("aceita a ordem certa e rejeita uma frase incompleta ou trocada", () => {
    expect(sentenceOrderMatches("This is a house", ["This", "is", "a", "house"])).toBe(true);
    expect(sentenceOrderMatches("This is a house", ["This", "is", "house"])).toBe(false);
    expect(sentenceOrderMatches("This is a house", ["This", "house", "is", "a"])).toBe(false);
  });
});
