import { beforeEach, describe, expect, it, vi } from "vitest";
const ai = vi.hoisted(() => ({ stream: vi.fn() }));
vi.mock("@lovable.dev/ai-gateway", () => ({ streamResponse: ai.stream, GatewayError: class extends Error {} }));
import { SKILL_CLASSES, skillsForClass } from "@/lib/skills";
import { skillKinds } from "@/lib/skills/spec";
import { conversationInput, mediationInput, writingInput, wordInput } from "@/lib/skills/shared";
import { cleanWord, countEnglishWords, readingWordId, saveSkillWork, skillWorkKey } from "@/lib/skill-progress";
import { correctConversation, correctMediation, correctWriting, explainReadingWord } from "@/lib/skill-practice.server";
import { mergeProgress } from "@/lib/account";
import { activateLocalAccount, forgetLocalAccount } from "@/lib/local-account";
import { DEFAULT, readProgress } from "@/lib/progress";

const result = { feedback: "Usa o passado nesta frase.", improved: "I visited my family last week.", strengths: ["A ideia está clara."] };
const response = (body: unknown) => ({ async *[Symbol.asyncIterator]() { yield { type: "response.output_text.delta", delta: JSON.stringify(body) }; } });

beforeEach(() => {
  ai.stream.mockReset();
  ai.stream.mockResolvedValue(response(result));
});

describe("faixas de habilidades das Classes 8–24", () => {
  it("tem exatamente as dezassete classes e só a 24ª tem projeto", () => {
    expect(SKILL_CLASSES.map((c) => c.classNumber)).toEqual(Array.from({ length: 17 }, (_, i) => i + 8));
    expect(SKILL_CLASSES.filter((c) => skillKinds(c).includes("project")).map((c) => c.classNumber)).toEqual([24]);
  });
  for (let n = 8; n <= 24; n++) {
    it(`${n}ª Classe: leitura, escrita e conversa têm matéria e todas as entradas passam pelos validadores`, () => {
      const activity = skillsForClass(n);
      if (!activity) throw new Error("Classe em falta");
      expect(activity.reading.text.length).toBeGreaterThan(200);
      expect(activity.reading.questions.length).toBeGreaterThan(0);
      expect(activity.writing.length).toBeGreaterThan(0);
      for (const task of activity.writing) {
        expect(writingInput.safeParse({ classNumber: n, task: task.prompt, text: "My written answer.", ...(task.minWords ? { minWords: task.minWords } : {}), ...(task.maxWords ? { maxWords: task.maxWords } : {}) }).success).toBe(true);
      }
      expect(conversationInput.safeParse({ classNumber: n, goal: activity.conversation.goal, history: [{ role: "assistant", content: activity.conversation.opening }, { role: "user", content: "This is my answer." }] }).success).toBe(true);
      if (activity.mediation) {
        expect(mediationInput.safeParse({ classNumber: n, task: activity.mediation.prompt, source: activity.mediation.source, sourceLanguage: activity.mediation.sourceLanguage, targetLanguage: activity.mediation.targetLanguage, text: "Here is my explanation." }).success).toBe(true);
      }
      if (activity.listening) {
        expect(activity.listening.script || activity.listening.recording?.url).toBeTruthy();
        expect(activity.listening.questions.length).toBeGreaterThan(0);
      }
      if (n >= 16) expect(activity.listening?.recording?.creator).toBeTruthy();
    });
  }
  it("mantém o formulário americano na 8ª, mediação desde a 10ª e pronúncia nas 13ª–15ª", () => {
    expect(skillsForClass(8)?.writing.some((t) => t.americanForm)).toBe(true);
    expect(SKILL_CLASSES.filter((c) => c.mediation).map((c) => c.classNumber)).toEqual(Array.from({ length: 15 }, (_, i) => i + 10));
    for (const n of [13, 14, 15]) expect(skillsForClass(n)?.pronunciation?.examples.length).toBeGreaterThan(0);
  });
  it("conta as palavras do relatório de 800–1.000 palavras sem contar espaços em branco", () => {
    expect(countEnglishWords(" ")).toBe(0);
    expect(countEnglishWords("  One\n two   three ")).toBe(3);
    expect(countEnglishWords(Array(800).fill("word").join(" "))).toBe(800);
  });
});

describe("correção das habilidades", () => {
  it("corrige escrita mantendo o texto, o contexto da classe e os limites", async () => {
    const corrected = await correctWriting({ classNumber: 12, task: "Write a complaint email.", text: "I visit my family last week.", minWords: 150, maxWords: 150 });
    expect(corrected).toEqual(result);
    const payload = ai.stream.mock.calls[0]?.[0];
    expect(payload.model).toBe("openai/gpt-6-astra");
    expect(payload.input[0].content).toContain("I visit my family last week.");
    expect(payload.input[0].content).toContain("150");
  });
  it("medeia a fonte, preservando o idioma de chegada", async () => {
    const corrected = await correctMediation({ classNumber: 16, task: "Explain this notice.", source: "A reunião começa às nove.", sourceLanguage: "pt", targetLanguage: "en", text: "The meeting starts at nine." });
    expect(corrected).toEqual(result);
    expect(ai.stream.mock.calls[0]?.[0].input[0].content).toContain("A reunião começa às nove.");
  });
  it("a conversa devolve a pergunta seguinte e o dicionário devolve sentido contextual", async () => {
    ai.stream.mockResolvedValueOnce(response({ ...result, reply: "Where did you go?" }));
    const reply = await correctConversation({ classNumber: 8, goal: "Talk about yesterday.", history: [{ role: "user", content: "I visit my family last week." }] });
    expect(reply.reply).toBe("Where did you go?");
    ai.stream.mockResolvedValueOnce(response({ meaning: "Receita", example: "Keep the receipt." }));
    expect(await explainReadingWord({ word: "receipt", context: "Bring the receipt." })).toEqual({ meaning: "Receita", example: "Keep the receipt." });
    expect(wordInput.safeParse({ word: "", context: "Text" }).success).toBe(false);
  });
  it("recusa correção incompleta e não repete uma chamada que falhou", async () => {
    ai.stream.mockResolvedValueOnce(response({ feedback: "Missing fields" }));
    await expect(correctWriting({ classNumber: 24, task: "Project report", text: "An answer" })).rejects.toThrow();
    expect(ai.stream).toHaveBeenCalledTimes(1);
    ai.stream.mockRejectedValueOnce(new Error("Network failure"));
    await expect(correctWriting({ classNumber: 24, task: "Project report", text: "An answer" })).rejects.toThrow();
    expect(ai.stream).toHaveBeenCalledTimes(2);
  });
});

describe("rascunhos das habilidades", () => {
  it("sincroniza a edição mais recente por atividade sem alterar exames", () => {
    const newer = { text: "New draft", updatedAt: "2026-12-10T12:00:00Z", correction: result };
    const older = { text: "Old draft", updatedAt: "2026-12-09T12:00:00Z" };
    const merged = mergeProgress({ ...DEFAULT, skillWork: { "12-writing-complaint": newer }, examsPassed: [11] }, { ...DEFAULT, skillWork: { "12-writing-complaint": older } });
    expect(merged.skillWork?.["12-writing-complaint"]).toEqual(newer);
    expect(merged.examsPassed).toEqual([11]);
  });
  it("guarda o rascunho só na conta atual", () => {
    activateLocalAccount("skill-test-a");
    const key = skillWorkKey(24, "project");
    saveSkillWork(key, { text: "Private report", updatedAt: "2026-12-10T12:00:00Z" });
    expect(readProgress().skillWork?.[key]?.text).toBe("Private report");
    activateLocalAccount("skill-test-b");
    expect(readProgress().skillWork?.[key]).toBeUndefined();
    forgetLocalAccount();
  });
  it("identifica a mesma palavra lida, apesar da pontuação", () => {
    expect(cleanWord('“Hello!”')).toBe("Hello");
    expect(readingWordId("Hello")).toBe("reading-hello");
    expect(readingWordId("HELLO")).toBe("reading-hello");
  });
});
