import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneLesson } from "@/components/ClassOneLesson";
import { FoundationConversation } from "@/components/FoundationConversation";
import { FoundationSentenceBuilder } from "@/components/FoundationSentenceBuilder";
import { classOneQuiz } from "@/lib/class-one-lessons";
import { LEVELS } from "@/lib/content";
import { foundationConversationTurns, foundationSentenceCombos } from "@/lib/foundation-lessons";
import * as speech from "@/lib/speech";

vi.mock("@/components/ClassOneRepetition", async () => {
  const { useEffect } = await import("react");
  return { ClassOneRepetition: ({ onEnd }: { onEnd: () => void }) => {
    useEffect(() => { onEnd(); }, []);
    return null;
  } };
});

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
    callbacks?.onEnd?.();
    return () => {};
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

async function write(answer: string) {
  const input = await screen.findByLabelText("Resposta escrita");
  fireEvent.change(input, { target: { value: answer } });
  fireEvent.click(screen.getByRole("button", { name: "OK" }));
}

async function build(sentence: string) {
  const first = sentence.split(/\s+/)[0];
  if (first) await screen.findAllByRole("button", { name: first });
  for (const token of sentence.split(/\s+/)) {
    const buttons = screen.getAllByRole("button", { name: token }).filter((button) => !button.hasAttribute("disabled"));
    const button = buttons[0];
    if (!button) throw new Error(`Missing word token ${token}`);
    fireEvent.click(button);
  }
  fireEvent.click(screen.getByRole("button", { name: "Verificar frase" }));
}

describe("formar frases antes da provinha", () => {
  it("obriga a ordenar e depois aceita a frase falada ou escrita", async () => {
    const combos = foundationSentenceCombos("2.1");
    const onFinish = vi.fn();
    render(<FoundationSentenceBuilder topicId="2.1" locale="mz" onFinish={onFinish} />);
    for (const combo of combos) {
      await waitFor(() => expect(document.querySelector("[data-foundation-sentences]")?.getAttribute("data-foundation-sentences")).toBe(combo.id));
      await build(combo.en);
      await write(combo.en);
    }
    await waitFor(() => expect(onFinish).toHaveBeenCalledTimes(1));
  });

  it("não aceita uma ordem errada", async () => {
    const combo = foundationSentenceCombos("2.1")[0];
    if (!combo) throw new Error("Missing sentence combo");
    render(<FoundationSentenceBuilder topicId="2.1" locale="mz" onFinish={() => {}} />);
    const wrong = combo.en.split(/\s+/).reverse();
    for (const token of wrong) {
      const button = screen.getAllByRole("button", { name: token })[0];
      if (button) fireEvent.click(button);
    }
    fireEvent.click(screen.getByRole("button", { name: "Verificar frase" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("A ordem ainda não está certa");
    expect(screen.queryByLabelText("Resposta escrita")).not.toBeInTheDocument();
  });
});

async function completeExercise(words: { id: string; en: string; pt: string }[]) {
  await waitFor(() => expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-greetings-exercise", "en-pt"));
  for (const word of words) {
    await waitFor(() => expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-exercise-word", word.id));
    await write(word.pt);
  }
  await waitFor(() => expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-greetings-exercise", "pt-en"));
  for (const word of words) {
    await waitFor(() => expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-exercise-word", word.id));
    await write(word.en);
  }
}

describe("conversa participada e cumulativa", () => {
  it("compreende a outra pessoa, forma respostas e conclui depois do tema anterior", async () => {
    const turns = foundationConversationTurns("2.2");
    const onFinish = vi.fn();
    render(<FoundationConversation topicId="2.2" locale="mz" onFinish={onFinish} />);
    for (const [index, turn] of turns.entries()) {
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-foundation-conversation")).toBe(turn.id));
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-conversation-stage")).toBe("translate"));
      await write(turn.partnerPt);
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-conversation-stage")).toBe("reply"));
      if (index % 2 === 1) await build(turn.replyEn);
      await write(turn.replyEn);
    }
    await waitFor(() => expect(onFinish).toHaveBeenCalledTimes(1));
  });
});

describe("percurso integral da Classe 2", () => {
  it("segue ensino → pronúncia → traduções → frases → provinha → conversa", async () => {
    const topic = LEVELS.find((level) => level.n === 2)?.topics.find((item) => item.id === "2.1");
    if (!topic) throw new Error("Missing topic 2.1");
    const onFinish = vi.fn();
    render(<ClassOneLesson topic={topic} locale="mz" returning={false} onFinish={onFinish} />);
    fireEvent.click(screen.getByRole("button", { name: "Começar aula com voz" }));
    await screen.findByText("Prática guiada");
    for (const word of topic.words) {
      await waitFor(() => expect(document.querySelector("[data-practice-word]")?.getAttribute("data-practice-word")).toBe(word.id));
      await write(word.en);
    }
    await completeExercise(topic.words);
    for (const combo of foundationSentenceCombos(topic.id)) {
      await waitFor(() => expect(document.querySelector("[data-foundation-sentences]")?.getAttribute("data-foundation-sentences")).toBe(combo.id));
      await build(combo.en);
      await write(combo.en);
    }
    const questions = classOneQuiz(topic.id, "mz");
    for (const question of questions) {
      await waitFor(() => expect(document.querySelector("[data-class-one-quiz]")?.getAttribute("data-class-one-quiz")).toBe(question.id));
      await write(question.answer);
    }
    for (const turn of foundationConversationTurns(topic.id)) {
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-foundation-conversation")).toBe(turn.id));
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-conversation-stage")).toBe("translate"));
      await write(turn.partnerPt);
      await waitFor(() => expect(document.querySelector("[data-foundation-conversation]")?.getAttribute("data-conversation-stage")).toBe("reply"));
      await write(turn.replyEn);
    }
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith({ correct: questions.length, total: questions.length, wrongIds: [], struggledIds: [] }));
  }, 30000);
});
