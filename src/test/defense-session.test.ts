import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  stream: vi.fn(),
  writes: [] as Array<Record<string, unknown>>,
  saved: true,
  grade: {
    correct: true,
    languageCorrect: true,
    taughtError: false,
    feedback: "Boa resposta.",
    nextQuestion: "",
  },
}));
vi.mock("@lovable.dev/ai-gateway", () => ({
  streamResponse: mocks.stream,
  GatewayError: class extends Error {},
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from: () => {
      const b = {
        update: (v: Record<string, unknown>) => {
          mocks.writes.push(v);
          return b;
        },
        eq: () => b,
        in: () => b,
        gt: () => b,
        select: () => b,
        maybeSingle: async () => ({
          data: mocks.saved
            ? { id: "d093a2c3-82db-49df-adf7-f08fb7c1a45e", user_id: "owner", level: 1 }
            : null,
          error: null,
        }),
      };
      return b;
    },
  },
}));
import { claimDefense } from "@/lib/defense-session.server";
import { defensePlan } from "@/lib/defense-plan";
const corr = { runID: "run", sessionID: "session", delegationID: "delegation" };
beforeEach(() => {
  mocks.writes.length = 0;
  mocks.saved = true;
  mocks.grade = {
    correct: true,
    languageCorrect: true,
    taughtError: false,
    feedback: "Boa resposta.",
    nextQuestion: "",
  };
  mocks.stream.mockImplementation(async () => ({
    async *[Symbol.asyncIterator]() {
      yield {
        type: "response.completed",
        response: {
          status: "completed",
          output: [
            {
              type: "message",
              role: "assistant",
              content: [{ type: "output_text", text: JSON.stringify(mocks.grade) }],
            },
          ],
        },
      };
    },
  }));
});
describe("avaliação e encerramento da defesa", () => {
  it("rejeita entrada sem autorização de tentativa", async () => {
    await expect(claimDefense("")).rejects.toThrow();
    expect(mocks.stream).not.toHaveBeenCalled();
  });
  it("nome e prontidão não acrescentam pontos", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    for (let i = 0; i < 2; i++) {
      const r = await s.evaluate(
        [{ role: "user", content: "sim" }],
        corr,
        new AbortController().signal,
      );
      expect(r.report.correct).toBe(0);
      expect(r.report.complete).toBe(false);
    }
  });
  it("silêncio perde a pergunta e a defesa continua", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    for (let i = 0; i < 2; i++)
      await s.evaluate([{ role: "user", content: "sim" }], corr, new AbortController().signal);
    const r = await s.evaluate([], corr, new AbortController().signal, true);
    expect(r.report.correct).toBe(0);
    expect(s.prompt()?.prompt).toContain("What is your name?");
  });
  it("responder em português quando se exige inglês perde ponto", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    for (let i = 0; i < 2; i++)
      await s.evaluate([{ role: "user", content: "sim" }], corr, new AbortController().signal);
    mocks.grade = { ...mocks.grade, languageCorrect: false };
    const r = await s.evaluate(
      [{ role: "user", content: "Estou bem" }],
      corr,
      new AbortController().signal,
    );
    expect(r.report.correct).toBe(0);
  });
  it("erro não ensinado não desconta, erro ensinado desconta", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    for (let i = 0; i < 2; i++)
      await s.evaluate([{ role: "user", content: "sim" }], corr, new AbortController().signal);
    mocks.grade = { ...mocks.grade, correct: false, taughtError: false };
    expect(
      (
        await s.evaluate(
          [{ role: "user", content: "advanced attempt" }],
          corr,
          new AbortController().signal,
        )
      ).report.correct,
    ).toBe(1);
    mocks.grade = { ...mocks.grade, taughtError: true };
    expect(
      (
        await s.evaluate(
          [{ role: "user", content: "taught mistake" }],
          corr,
          new AbortController().signal,
        )
      ).report.correct,
    ).toBe(1);
  });
  it("encerra definitivamente após aprovação sem reexecutar IA", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    let r;
    for (const _ of defensePlan())
      r = await s.evaluate(
        [{ role: "user", content: "valid answer" }],
        corr,
        new AbortController().signal,
      );
    expect(r?.report).toMatchObject({ complete: true, passed: true, correct: 22, total: 22 });
    expect(mocks.writes.at(-1)?.["status"]).toBe("passed");
    const calls = mocks.stream.mock.calls.length;
    await expect(s.evaluate([], corr, new AbortController().signal)).rejects.toThrow(
      "Defesa terminada",
    );
    expect(mocks.stream).toHaveBeenCalledTimes(calls);
  });
  it("não guarda nota quando um resultado foi substituído por transcrição nova", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    await expect(
      s.evaluate(
        [{ role: "user", content: "partial" }],
        corr,
        new AbortController().signal,
        false,
        () => false,
      ),
    ).rejects.toThrow("contexto");
    expect(s.prompt()?.stage).toBe("welcome");
  });
  it("falha ao guardar nunca anuncia aprovação", async () => {
    const s = await claimDefense("d093a2c3-82db-49df-adf7-f08fb7c1a45e");
    await s.activate();
    mocks.saved = false;
    await expect(
      s.evaluate([{ role: "user", content: "answer" }], corr, new AbortController().signal),
    ).rejects.toThrow("guardar");
  });
});
