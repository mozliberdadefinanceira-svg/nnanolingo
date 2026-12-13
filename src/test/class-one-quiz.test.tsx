import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneQuiz } from "@/components/ClassOneQuiz";
import { classOneQuiz } from "@/lib/class-one-lessons";
import * as speech from "@/lib/speech";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
    queueMicrotask(() => callbacks?.onEnd?.());
    return () => {};
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("provinha de Cumprimentos sem ajuda", () => {
  it("is audio-only in English: neither the expression nor its translation is written", () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "translate-en-pt-g1-hello");
    if (!question) throw new Error("Missing Hello question");
    render(<ClassOneQuiz questions={[question]} onFinish={() => {}} />);
    expect(screen.queryByText("Hello")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ouvir outra vez em inglês" })).toBeInTheDocument();
    expect(screen.queryByText("Olá")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Como se lê")).not.toBeInTheDocument();
    expect(screen.queryByText("Toca na resposta certa")).not.toBeInTheDocument();
  });

  it("is audio-only in Portuguese too", () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "translate-pt-en-g1-hi");
    if (!question) throw new Error("Missing Hi question");
    render(<ClassOneQuiz questions={[question]} onFinish={() => {}} />);
    expect(screen.queryByText("Oi")).not.toBeInTheDocument();
    expect(screen.queryByText("Hi")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ouvir outra vez em português" })).toBeInTheDocument();
  });

  it("accepts a spoken or written Portuguese answer and reports the unaided score", async () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "translate-en-pt-g1-hello");
    if (!question) throw new Error("Missing Hello question");
    const onFinish = vi.fn();
    render(<ClassOneQuiz questions={[question]} onFinish={onFinish} />);
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), { target: { value: "Olá" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith(
      expect.objectContaining({ correct: 1, total: 1, wrongIds: [] }),
    ));
  });

  it("does not reveal the correct answer after a miss", async () => {
    const question = classOneQuiz("1.1", "mz").find((item) => item.id === "translate-en-pt-g1-hello");
    if (!question) throw new Error("Missing Hello question");
    const onFinish = vi.fn();
    render(<ClassOneQuiz questions={[question]} onFinish={onFinish} />);
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), { target: { value: "Bom dia" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("Vamos rever isto no fim.")).toBeInTheDocument();
    expect(screen.queryByText("Olá")).not.toBeInTheDocument();
    await waitFor(() => expect(onFinish).toHaveBeenCalledWith(
      expect.objectContaining({ correct: 0, wrongSources: ["g1-hello"] }),
    ));
  });

  it("applies the same Portuguese audio-only rule to the other Class 1 themes", () => {
    const question = classOneQuiz("1.2", "mz").find((item) => item.id === "translate-pt-en-g1-seeyoulater");
    if (!question) throw new Error("Missing See you later question");
    render(<ClassOneQuiz questions={[question]} onFinish={() => {}} />);
    expect(screen.queryByText("Até mais tarde")).not.toBeInTheDocument();
    expect(screen.queryByText("See you later")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ouvir outra vez em português" })).toBeInTheDocument();
  });

  it("mixes both directions and includes the four everyday combinations", () => {
    const quiz = classOneQuiz("1.1", "mz");
    expect(quiz).toHaveLength(12);
    expect(quiz.filter((item) => item.promptLang === "en").length).toBeGreaterThan(0);
    expect(quiz.filter((item) => item.promptLang === "pt").length).toBeGreaterThan(0);
    expect(quiz.map((item) => item.prompt)).toEqual(expect.arrayContaining([
      "Hello, how are you?", "Hi, good morning", "Oi, como está?", "Estou bem, obrigado",
    ]));
  });
});
