import { classOneEnglishRecorded } from "@/lib/voice-audio";
import { describe, it, expect } from "vitest";
import { EXAM_REPLAYS,
  roundPassed, defenseAvailable, DEFENSE_WAIT_MS, DEFENSE_PASS } from "@/lib/certification";
import {
  checkpointDone,
  examDone,
  examPhaseDone,
  topicUnlocked,
  levelUnlocked,
  DEFAULT,
} from "@/lib/progress";
import { exerciseActivities, examActivities, interviewAnswer } from "@/lib/assessment-content";
import { defensePlan } from "@/lib/defense-plan";
const full = { correct: 17, total: 20, answered: 20 };
describe("regras de exercícios, exame e defesa da Classe 1", () => {
  it("o áudio do exame permite só uma repetição", () => expect(EXAM_REPLAYS).toBe(1));
  it("85% com conclusão integral aprova o exercício", () => expect(roundPassed(full)).toBe(true));
  it("84% com conclusão integral não aprova", () =>
    expect(roundPassed({ correct: 84, total: 100, answered: 100 })).toBe(false));
  it("90% sem terminar não aprova", () =>
    expect(roundPassed({ correct: 18, total: 20, answered: 18 })).toBe(false));
  it("Tema 6 espera o Exercício 1", () => {
    const p = { ...DEFAULT, topicsDone: ["1.1", "1.2", "1.3", "1.4", "1.5"] };
    expect(topicUnlocked(p, "1.6")).toBe(false);
    expect(topicUnlocked({ ...p, exerciseResults: { "1-meio": full } }, "1.6")).toBe(true);
  });
  it("Exercício 2 incompleto não desbloqueia o exame", () =>
    expect(
      checkpointDone(
        { ...DEFAULT, exerciseResults: { "1-final": { ...full, answered: 19 } } },
        1,
        "final",
      ),
    ).toBe(false));
  it("cada fase exige conclusão e 85%", () => {
    expect(examPhaseDone({ ...DEFAULT, examPhases: { "1-1": full } }, 1, 1)).toBe(true);
    expect(
      examPhaseDone({ ...DEFAULT, examPhases: { "1-1": { ...full, correct: 16 } } }, 1, 1),
    ).toBe(false);
  });
  it("defesa exige as três fases", () => {
    expect(examDone({ ...DEFAULT, examPhases: { "1-1": full, "1-2": full } }, 1)).toBe(false);
    expect(examDone({ ...DEFAULT, examPhases: { "1-1": full, "1-2": full, "1-3": full } }, 1)).toBe(
      true,
    );
  });
  it("90% aprova a defesa", () =>
    expect(roundPassed({ correct: 90, total: 100, answered: 100 }, DEFENSE_PASS)).toBe(true));
  it("89% não aprova a defesa", () =>
    expect(roundPassed({ correct: 89, total: 100, answered: 100 }, DEFENSE_PASS)).toBe(false));
  it("espera exatamente duas horas depois de reprovar", () => {
    const failed = "2026-12-08T12:00:00Z",
      start = Date.parse(failed);
    expect(DEFENSE_WAIT_MS).toBe(7200000);
    expect(defenseAvailable(failed, start + 7199999)).toBe(false);
    expect(defenseAvailable(failed, start + 7200000)).toBe(true);
  });
  it("só a defesa abre a Classe 2; exames seguintes continuam iguais", () => {
    expect(levelUnlocked({ ...DEFAULT, examsPassed: [1] }, 2)).toBe(false);
    expect(levelUnlocked({ ...DEFAULT, defensesPassed: [1] }, 2)).toBe(true);
    expect(levelUnlocked({ ...DEFAULT, examsPassed: [2] }, 3)).toBe(true);
  });
  it("Exercício 1 não contém Temas 6–10", () => {
    const list = exerciseActivities(1, "meio", "mz");
    expect(list).toHaveLength(20);
    expect(list.every((a) => a.topics.every((t) => Number(t.split(".")[1]) <= 5))).toBe(true);
    expect(new Set(list.map((a) => a.kind))).toEqual(new Set(["translate", "choose", "interview", "gap"]));
  });
  it("Exercício 2 pesa mais nos Temas 6–10", () => {
    const list = exerciseActivities(1, "final", "mz");
    expect(
      list.filter((a) => a.topics.some((t) => Number(t.split(".")[1]) >= 6)).length,
    ).toBeGreaterThan(10);
    expect(list.some((a) => a.topics.includes("1.1") || a.topics.includes("1.2"))).toBe(true);
  });
  it("fase 1 mistura montagem e lacunas com quatro opções", () => {
    const list = examActivities(1, 1, "mz");
    expect(list).toHaveLength(20);
    expect(list.filter((a) => a.kind === "gap").every((a) => a.options?.length === 4)).toBe(true);
    expect(
      list
        .filter((a) => a.kind === "build")
        .every(
          (a) => (a.tokens?.length ?? 0) > a.word.en.replace(/[.!?,]/g, "").split(/\s+/).length,
        ),
    ).toBe(true);
  });
  it("fase 2 tem respostas e interpretação sem cumprimentos que entreguem a resposta", () => {
    const list = examActivities(1, 2, "mz");
    expect(new Set(list.map((a) => a.kind))).toEqual(new Set(["reply", "listen-choice"]));
    expect(
      list
        .filter((a) => a.kind === "listen-choice")
        .every((a) => a.options?.length === 3 && a.audioParts?.length === 1 && a.audioParts[0] === a.word.en),
    ).toBe(true);
  });
  it("todas as falas da fase 2 têm gravações inglesas completas", () => {
    const list = examActivities(1, 2, "mz");
    expect(
      list.every((a) => (a.audioParts ?? [a.audio ?? ""]).every(classOneEnglishRecorded)),
    ).toBe(true);
  });
  it("fase 3 mantém quatro trocas seguidas, sem opções ou peças", () => {
    const list = examActivities(1, 3, "mz");
    expect(list.slice(4, 8).every((a) => a.kind === "conversation")).toBe(true);
    expect(list.every((a) => !a.options && !a.tokens && !a.gap)).toBe(true);
  });
  it("entrevista aceita nome e local mas rejeita português", () => {
    expect(interviewAnswer("What is your name?", "My name is Edson")).toBe(true);
    expect(interviewAnswer("Where do you live?", "I live in Maputo")).toBe(true);
    expect(interviewAnswer("Where do you live?", "Eu moro em Maputo")).toBe(false);
  });
  it("acolhimento não pontua, duelo tem seis rodadas e criação três frases defendidas", () => {
    const plan = defensePlan();
    expect(
      plan.filter((t) => t.stage === "welcome").every((t) => !t.scored && t.target === "pt"),
    ).toBe(true);
    expect(plan.filter((t) => t.stage === "duel")).toHaveLength(6);
    expect(plan.filter((t) => t.stage === "create")).toHaveLength(6);
    expect(plan.filter((t) => t.stage === "interpreter")).toHaveLength(5);
    expect(new Set(plan.filter((t) => t.stage === "interpreter").map((t) => t.character))).toEqual(
      new Set(["João", "Maria"]),
    );
  });
});
