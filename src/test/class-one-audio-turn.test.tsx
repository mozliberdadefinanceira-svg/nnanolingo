import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneQuiz } from "@/components/ClassOneQuiz";
import { GreetingsExercise } from "@/components/GreetingsExercise";
import { classOneQuiz, classOneTopics } from "@/lib/class-one-lessons";
import { setVoiceScope } from "@/lib/voice-audio";
import * as speech from "@/lib/speech";

const mic = vi.hoisted(() => vi.fn());
vi.mock("@/components/Session", () => ({ MicButton: (props: unknown) => { mic(props); return null; } }));
let callbacks: speech.SpeechSequenceCallbacks | undefined;
const currentMic = () => mic.mock.calls.at(-1)?.[0] as { autoStart: number; disabled: boolean; onResult: (answers: string[]) => void };
beforeEach(() => {
  localStorage.clear();
  mic.mockClear();
  setVoiceScope("greetings");
  callbacks = undefined;
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, handlers) => {
    callbacks = handlers;
    return () => {};
  });
});
afterEach(() => { cleanup(); setVoiceScope(null); vi.restoreAllMocks(); });

describe("áudio inteiro antes de abrir o microfone da Classe 1", () => {
  for (const topic of classOneTopics()) {
    for (const direction of ["en", "pt"] as const) {
      it(`${topic.id}: ${direction} não abre ao carregar ou falhar; só depois de terminar`, () => {
        const question = classOneQuiz(topic.id, "mz").find(item => item.promptLang === direction);
        if (!question) throw new Error("Missing question");
        render(<ClassOneQuiz questions={[question]} onFinish={() => {}} />);
        expect(vi.mocked(speech.speakSequence).mock.calls[0]?.[0]).toEqual([
          expect.objectContaining({ text: question.prompt, lang: direction === "en" ? "en-US" : "pt-PT" }),
        ]);
        expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
        act(() => callbacks?.onError?.());
        expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
        fireEvent.click(screen.getByRole("button", { name: direction === "en" ? "Ouvir outra vez em inglês" : "Ouvir outra vez em português" }));
        expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
        act(() => callbacks?.onEnd?.());
        expect(currentMic()).toMatchObject({ autoStart: 1, disabled: false });
      });
    }
  }

  it("não reutiliza o pedido automático da pergunta anterior", async () => {
    const questions = classOneQuiz("1.2", "mz").slice(0, 2);
    const first = questions[0];
    if (!first) throw new Error("Missing question");
    render(<ClassOneQuiz questions={questions} onFinish={() => {}} />);
    act(() => callbacks?.onEnd?.());
    expect(currentMic().autoStart).toBe(1);
    act(() => currentMic().onResult([first.answer]));
    await waitFor(() => expect(vi.mocked(speech.speakSequence)).toHaveBeenCalledTimes(2));
    act(() => callbacks?.onEnd?.());
    expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
    act(() => callbacks?.onEnd?.());
    expect(currentMic()).toMatchObject({ autoStart: 1, disabled: false });
  });

  it("o exercício aguarda instrução e expressão, incluindo repetição e ajuda", async () => {
    const word = classOneTopics()[0]?.words[0];
    if (!word) throw new Error("Missing word");
    render(<GreetingsExercise words={[word]} locale="mz" onFinish={() => {}} />);
    expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
    act(() => callbacks?.onError?.());
    expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
    fireEvent.click(screen.getByRole("button", { name: "Ouvir em inglês" }));
    act(() => callbacks?.onEnd?.());
    expect(currentMic()).toMatchObject({ autoStart: 1, disabled: false });
    act(() => currentMic().onResult([word.pt]));
    await waitFor(() => expect(vi.mocked(speech.speakSequence)).toHaveBeenCalledTimes(3));
    act(() => callbacks?.onEnd?.());
    const parts = vi.mocked(speech.speakSequence).mock.calls.at(-1)?.[0];
    expect(parts?.at(-1)).toEqual({ text: word.pt, lang: "pt-PT" });
    expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
    act(() => callbacks?.onEnd?.());
    fireEvent.click(screen.getByRole("button", { name: "Ver e ouvir a resposta" }));
    expect(currentMic()).toMatchObject({ autoStart: 0, disabled: true });
    act(() => callbacks?.onEnd?.());
    expect(currentMic()).toMatchObject({ autoStart: 3, disabled: false });
  });
});