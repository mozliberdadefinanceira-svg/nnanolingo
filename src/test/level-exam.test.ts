import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ stream: vi.fn(), writes: [] as Array<Record<string, unknown>>, score: 10 }));
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse: mocks.stream, GatewayError: class extends Error {} }));
import {
  AI_DAILY_LIMIT,
  examPassed,
  examSummary,
  defensePassed,
  gradeChoices,
  requiredDefense,
  type ExamAttempt,
  type ExamPart,
} from "@/lib/level-exam";
import { answerKey, levelThemes, publicExam } from "@/lib/level-exam-content.server";
import { levelDefensePlan, levelDefenseSession, TURN_POINTS } from "@/lib/level-defense.server";
import { DEFAULT, levelUnlocked, type Progress } from "@/lib/progress";

const NOW = Date.parse("2026-12-10T12:00:00Z");
const HOUR = 60 * 60 * 1000;
const attempt = (part: ExamPart, score: number, hoursAgo: number): ExamAttempt => {
  const at = new Date(NOW - hoursAgo * HOUR).toISOString();
  return { part, score, feedback: "", topics: ["12ª Classe · Perguntas indiretas"], createdAt: at, finishedAt: at };
};

describe("aprovação no exame de nível", () => {
  it("exige 80% em cada parte e 85% de nota geral", () => {
    expect(examPassed({ listening: 80, reading: 80, writing: 90, mediation: 90 })).toBe(true);
    expect(examPassed({ listening: 80, reading: 80, writing: 80, mediation: 80 })).toBe(false);
    expect(examPassed({ listening: 100, reading: 100, writing: 100, mediation: 79 })).toBe(false);
    expect(examPassed({ listening: 100, reading: 100, writing: 100 })).toBe(false);
  });
  it("corrige escuta e leitura sem IA, e resposta em branco conta como errada", () => {
    expect(gradeChoices(["a", "b", "c", "d", "e"], ["a", "b", "c", "d", "x"])).toBe(80);
    expect(gradeChoices(["a", "b"], ["a"])).toBe(50);
  });
});

describe("reprovação", () => {
  it("reabre só a parte reprovada, depois de duas horas, com os temas para rever", () => {
    const attempts = [attempt("listening", 90, 5), attempt("reading", 60, 1)];
    const waiting = examSummary(attempts, NOW);
    expect(waiting.parts.listening.open).toBe(false);
    expect(waiting.parts.reading.open).toBe(false);
    expect(waiting.parts.reading.retryAt).toBe(new Date(NOW + HOUR).toISOString());
    expect(waiting.parts.reading.topics).toEqual(["12ª Classe · Perguntas indiretas"]);
    expect(waiting.parts.writing.open).toBe(true);
    const later = examSummary(attempts, NOW + HOUR + 1);
    expect(later.parts.reading.open).toBe(true);
    expect(later.parts.listening.open).toBe(false);
  });
  it("limita a três tentativas por dia as partes corrigidas por IA", () => {
    const attempts = [attempt("writing", 50, 20), attempt("writing", 55, 12), attempt("writing", 60, 3)];
    const summary = examSummary(attempts, NOW);
    expect(AI_DAILY_LIMIT).toBe(3);
    expect(summary.parts.writing.attemptsLeft).toBe(0);
    expect(summary.parts.writing.open).toBe(false);
    expect(examSummary(attempts, NOW + 5 * HOUR).parts.writing.open).toBe(true);
    expect(summary.parts.reading.attemptsLeft).toBeNull();
  });
  it("com tudo acima de 80% mas nota geral abaixo de 85%, reabre as partes mais fracas", () => {
    const summary = examSummary(
      [attempt("listening", 80, 5), attempt("reading", 80, 5), attempt("writing", 82, 5), attempt("mediation", 90, 5)],
      NOW,
    );
    expect(summary.passed).toBe(false);
    expect(summary.overall).toBe(83);
    expect(summary.parts.listening.open).toBe(true);
    expect(summary.parts.mediation.open).toBe(false);
  });
  it("uma correção sem nota conta no limite pago e espera duas horas", () => {
    const broken = { ...attempt("writing", 0, 1), score: null };
    const summary = examSummary([broken], NOW);
    expect(summary.parts.writing.best).toBeNull();
    expect(summary.parts.writing.attemptsLeft).toBe(2);
    expect(summary.parts.writing.open).toBe(false);
    expect(summary.parts.writing.retryAt).toBe(new Date(NOW + HOUR).toISOString());
  });
  it("fecha todas as partes quando o exame está aprovado", () => {
    const summary = examSummary(
      [attempt("listening", 90, 5), attempt("reading", 80, 5), attempt("writing", 85, 5), attempt("mediation", 90, 5)],
      NOW,
    );
    expect(summary.passed).toBe(true);
    expect(Object.values(summary.parts).some((p) => p.open)).toBe(false);
  });
});

describe("bloqueio da classe seguinte", () => {
  const student = (extra: Partial<Progress>): Progress => ({ ...DEFAULT, ...extra });
  it("a 13ª Classe só abre com a defesa do B1 e a 17ª com a do B2", () => {
    expect(requiredDefense(13)).toBe(12);
    expect(requiredDefense(17)).toBe(16);
    expect(levelUnlocked(student({ examsPassed: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }), 13)).toBe(false);
    expect(levelUnlocked(student({ defensesPassed: [12] }), 13)).toBe(true);
    expect(levelUnlocked(student({ examsPassed: [16], defensesPassed: [12] }), 17)).toBe(false);
    expect(levelUnlocked(student({ defensesPassed: [12, 16] }), 17)).toBe(false) // C1 está "Em breve" por decisão do dono;
  });
  it("as outras classes continuam a abrir com o exame anterior", () => {
    expect(levelUnlocked(student({ examsPassed: [13] }), 14)).toBe(true);
    expect(levelUnlocked(student({ examsPassed: [] }), 14)).toBe(false);
  });
});

describe("conteúdo dos exames B1 e B2", () => {
  for (const level of [12, 16] as const) {
    it(`nível ${level}: dez perguntas de escuta e dez de leitura, sem respostas enviadas ao aluno`, () => {
      const exam = publicExam(level);
      const themes = levelThemes(level);
      for (const part of ["listening", "reading"] as const) {
        const key = answerKey(level, part);
        const questions = exam[part].flatMap((p) => p.questions);
        expect(questions).toHaveLength(10);
        expect(key).toHaveLength(10);
        key.forEach((item, i) => {
          expect(questions[i]?.options).toContain(item.answer);
          expect(new Set(questions[i]?.options).size).toBe(4);
          expect(themes).toContain(item.topic);
        });
        // The right option must not sit in a fixed position.
        expect(new Set(key.map((item, i) => questions[i]?.options.indexOf(item.answer))).size).toBeGreaterThan(1);
        expect(JSON.stringify(questions)).not.toContain("topic");
      }
      expect(exam.writing.length).toBe(level === 12 ? 1 : 2);
      expect(exam.mediation.source.length).toBeGreaterThan(100);
    });
  }
});

describe("defesa oral de nível", () => {
  const corr = { runID: "run", sessionID: "session", delegationID: "delegation" };
  const admin = {
    from: () => {
      const b = {
        update: (v: Record<string, unknown>) => {
          mocks.writes.push(v);
          return b;
        },
        eq: () => b,
        in: () => b,
        select: () => b,
        maybeSingle: async () => ({ data: { id: "a" }, error: null }),
      };
      return b;
    },
  } as unknown as Parameters<typeof levelDefenseSession>[2];
  beforeEach(() => {
    mocks.writes.length = 0;
    mocks.stream.mockImplementation(async () => ({
      async *[Symbol.asyncIterator]() {
        yield {
          type: "response.completed",
          response: {
            status: "completed",
            output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text: JSON.stringify({ score: mocks.score, ready: true, feedback: "Faltou desenvolver.", topic: "" }) }] }],
          },
        };
      },
    }));
  });
  async function run(scores: number[]) {
    const session = levelDefenseSession({ id: "a", user_id: "u", level: 12 }, 12, admin);
    await session.activate();
    let last = await session.evaluate([], corr, new AbortController().signal);
    for (const score of scores) {
      mocks.score = score;
      last = await session.evaluate([], corr, new AbortController().signal);
    }
    return last.report;
  }
  it("tem dez perguntas pontuadas em cada nível e 90% é o mínimo", () => {
    for (const level of [12, 16] as const) expect(levelDefensePlan(level).filter((t) => t.scored)).toHaveLength(10);
    expect(TURN_POINTS).toBe(10);
    expect(defensePassed(90, 100)).toBe(true);
    expect(defensePassed(89, 100)).toBe(false);
  });
  it("aprova com 90% e guarda a defesa como aprovada", async () => {
    const report = await run([10, 10, 10, 10, 10, 10, 10, 10, 5, 5]);
    expect(report).toMatchObject({ complete: true, passed: true, correct: 90, total: 100 });
    expect(mocks.writes.at(-1)).toMatchObject({ status: "passed", correct: 90, total: 100 });
  });
  it("reprova com 89% e não aprova por silêncio", async () => {
    const report = await run([10, 10, 10, 10, 10, 10, 10, 10, 5, 4]);
    expect(report).toMatchObject({ complete: true, passed: false, correct: 89 });
    expect(mocks.writes.at(-1)).toMatchObject({ status: "failed" });
    const session = levelDefenseSession({ id: "a", user_id: "u", level: 16 }, 16, admin);
    await session.evaluate([], corr, new AbortController().signal);
    const silent = await session.evaluate([], corr, new AbortController().signal, true);
    expect(silent.report.correct).toBe(0);
  });
  it("não começa a pontuar enquanto o aluno não disser que está pronto", async () => {
    mocks.stream.mockImplementationOnce(async () => ({
      async *[Symbol.asyncIterator]() {
        yield { type: "response.completed", response: { status: "completed", output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text: JSON.stringify({ score: 0, ready: false, feedback: "", topic: "" }) }] }] } };
      },
    }));
    const session = levelDefenseSession({ id: "a", user_id: "u", level: 12 }, 12, admin);
    const waiting = await session.evaluate([], corr, new AbortController().signal);
    expect(waiting.report.complete).toBe(false);
    expect(session.prompt()?.scored).toBe(false);
  });
});
