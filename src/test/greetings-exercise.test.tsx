import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GreetingsExercise } from "@/components/GreetingsExercise";
import { LEVELS } from "@/lib/content";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN, greetingsRetryQueue } from "@/lib/greetings-lesson";
import * as speech from "@/lib/speech";

const words = LEVELS[0]!.topics.find((topic) => topic.id === "1.1")!.words.slice(0, 2);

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

describe("exercício obrigatório de Cumprimentos", () => {
  it("moves a missed expression behind the next one until it is correct", () => {
    expect(greetingsRetryQueue(["Hello", "Hi"], 0)).toEqual(["Hi", "Hello"]);
    expect(greetingsRetryQueue(["Hello"], 0)).toEqual(["Hello"]);
  });

  it("speaks each direction's instructions once and offers answer help only in Portuguese → English", async () => {
    const spoken = vi.mocked(speech.speakSequence);
    const onFinish = vi.fn();
    render(<GreetingsExercise words={words} locale="mz" onFinish={onFinish} />);
    expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-greetings-exercise", "en-pt");
    expect(screen.queryByRole("button", { name: "Ver e ouvir a resposta" })).not.toBeInTheDocument();
    await waitFor(() => expect(spoken).toHaveBeenCalled());
    expect(spoken.mock.calls.filter(([parts]) => parts.some((part) => part.text === GREETINGS_EXERCISE_EN_PT))).toHaveLength(1);

    fireEvent.change(await screen.findByLabelText("Resposta escrita"), { target: { value: "Olá" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await screen.findByText("Hi");
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), { target: { value: "Oi" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() => expect(screen.getByTestId("greetings-exercise")).toHaveAttribute("data-greetings-exercise", "pt-en"));
    expect(spoken.mock.calls.filter(([parts]) => parts.some((part) => part.text === GREETINGS_EXERCISE_PT_EN))).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Ver e ouvir a resposta" }));
    expect(screen.getByTestId("greetings-answer-help")).toHaveTextContent("Hello");
    expect(spoken.mock.calls.filter(([parts]) => parts.some((part) => part.text === GREETINGS_EXERCISE_EN_PT))).toHaveLength(1);
    expect(spoken.mock.calls.filter(([parts]) => parts.some((part) => part.text === GREETINGS_EXERCISE_PT_EN))).toHaveLength(1);
  });

  it("uses natural-speed English recordings during the exercise", async () => {
    const spoken = vi.mocked(speech.speakSequence);
    render(<GreetingsExercise words={[words[0]!]} locale="mz" onFinish={() => {}} />);
    await waitFor(() => expect(spoken).toHaveBeenCalled());
    const english = spoken.mock.calls.flatMap(([parts]) => parts).find((part) => part.lang === "en-US");
    expect(english).toMatchObject({ text: "Hello", natural: true });
  });
});
