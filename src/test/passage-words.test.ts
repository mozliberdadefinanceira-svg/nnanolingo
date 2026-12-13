import { describe, expect, it, vi } from "vitest";
import { mergeProgress } from "@/lib/account";
import { bookWords } from "@/lib/mentor";
import { NEW_CLASSES } from "@/lib/lessons";
import { classOneQuiz } from "@/lib/class-one-lessons";
import { containsPassage, passageExamples, passageHelp, passageKey, tokens, PASSAGE_CATALOG } from "@/lib/passage/catalog";
import { encounterPassage, mergePassageBanks, passageBankWords } from "@/lib/passage/progress";
import { DEFAULT } from "@/lib/progress";

const scoped = NEW_CLASSES.filter((spec) => spec.n >= 4 && spec.n <= 12);
const water = PASSAGE_CATALOG.find((word) => word.en === "water");
if (!water) throw new Error("O catálogo deve conter water");

describe("palavras de passagem (Classes 4 a 12)", () => {
  it("marca até 3 por aula nas Classes 4–7 e até 5 nas Classes 8–12", () => {
    for (const spec of scoped) for (const lesson of spec.lessons)
      expect((lesson.passage ?? []).length, lesson.id).toBeLessThanOrEqual(spec.n <= 7 ? 3 : 5);
    for (const spec of scoped) expect(spec.lessons.some((lesson) => (lesson.passage ?? []).length > 0), `Classe ${spec.n}`).toBe(true);
  });

  it("só usa palavras que já estão nos exemplos da aula e nunca o conteúdo principal", () => {
    for (const spec of scoped) for (const lesson of spec.lessons) {
      const primary = new Set(lesson.items.flatMap((item) => tokens(item.en)));
      const examples = passageExamples(lesson);
      for (const [en] of lesson.passage ?? []) {
        expect(primary.has(passageKey(en)), `${lesson.id} ${en}`).toBe(false);
        expect(examples.some((text) => containsPassage(text, en)), `${lesson.id} ${en}`).toBe(true);
      }
    }
  });

  it("nunca pergunta uma palavra de passagem na provinha", () => {
    for (const spec of scoped) for (const lesson of spec.lessons) for (const [en] of lesson.passage ?? [])
      for (const question of classOneQuiz(lesson.id, "mz")) {
        const english = question.promptLang === "pt" ? question.answer : question.prompt ?? question.english ?? "";
        expect(containsPassage(english, en), `${lesson.id} ${question.id} ${en}`).toBe(false);
      }
  });

  it("dá tradução na Classe 4, pista visual nas Classes 5–8 e contexto nas Classes 9–12", () => {
    expect(passageHelp(4)).toBe("translation");
    expect([5, 6, 7, 8].map(passageHelp)).toEqual(["image", "image", "image", "image"]);
    expect([9, 10, 11, 12].map(passageHelp)).toEqual(["context", "context", "context", "context"]);
  });
});

describe("banco de palavras: contagem de encontros", () => {
  it("conta um encontro por contexto e por dia, nunca por toque repetido", () => {
    const first = encounterPassage(DEFAULT, water, "4.1:I drink water", "2026-12-10");
    expect(first.passageBank?.["water"]?.encounters).toHaveLength(1);
    const again = encounterPassage(first, water, "4.1:I drink water", "2026-12-10");
    expect(again).toBe(first);
    const otherContext = encounterPassage(first, water, "4.2:We need water", "2026-12-10");
    const otherDay = encounterPassage(otherContext, water, "4.1:I drink water", "2026-12-11");
    expect(otherDay.passageBank?.["water"]?.encounters).toHaveLength(3);
  });

  it("não dá XP nem respostas certas, e marca revisão para o dia seguinte", () => {
    const next = encounterPassage(DEFAULT, water, "4.1:I drink water", "2026-12-10");
    expect(next.xp).toBe(DEFAULT.xp);
    expect(next.words["passage-water"]).toMatchObject({ correct: 0, wrong: 0, due: "2026-12-11" });
    expect(passageBankWords(next).map((word) => word.en)).toEqual(["water"]);
  });

  it("junta dois aparelhos pela união dos encontros, sem duplicar", () => {
    const phone = { water: { ...water, encounters: ["2026-12-10:a", "2026-12-10:b"] } };
    const laptop = { water: { ...water, encounters: ["2026-12-10:b", "2026-12-11:c"] }, bus: { en: "bus", pt: "Machimbombo", icon: "🧳", encounters: ["2026-12-11:d"] } };
    const merged = mergePassageBanks(phone, laptop);
    expect(merged["water"]?.encounters).toEqual(["2026-12-10:a", "2026-12-10:b", "2026-12-11:c"]);
    expect(merged["bus"]?.encounters).toHaveLength(1);
    const synced = mergeProgress({ ...DEFAULT, passageBank: phone }, { passageBank: laptop });
    expect(synced.passageBank).toEqual(merged);
    expect(bookWords(synced).filter((word) => word.id === "passage-water")).toHaveLength(1);
    expect(bookWords(synced).find((word) => word.id === "passage-bus")?.pt).toBe("Machimbombo");
  });

  it("conserva os encontros ao recarregar, sem os mostrar noutra conta", async () => {
    vi.resetModules();
    const accounts = await import("@/lib/local-account");
    const progress = await import("@/lib/progress");
    accounts.activateLocalAccount("passage-test-learner-a");
    progress.replaceProgress(encounterPassage(DEFAULT, water, "4.1:I drink water", "2026-12-10"));
    accounts.activateLocalAccount("passage-test-learner-b");
    expect(progress.readProgress().passageBank).toBeUndefined();
    accounts.activateLocalAccount("passage-test-learner-a");
    expect(progress.readProgress().passageBank?.["water"]?.encounters).toEqual(["2026-12-10:4.1:I drink water"]);
    accounts.forgetLocalAccount();
    localStorage.removeItem(accounts.accountKey("nanolingo:v1", "passage-test-learner-b"));
  });
});
