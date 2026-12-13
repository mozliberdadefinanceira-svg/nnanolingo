import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneReview } from "@/components/ClassOneReview";
import { classOneQuiz } from "@/lib/class-one-lessons";
import { setVoiceScope, voiceScope } from "@/lib/voice-audio";
import * as speech from "@/lib/speech";

beforeEach(() => {
  vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
    queueMicrotask(() => callbacks?.onEnd?.());
    return () => {};
  });
});
afterEach(() => {
  cleanup();
  setVoiceScope(null);
  vi.restoreAllMocks();
});

describe("revisão da Classe 1 no mesmo modelo da aula", () => {
  it("usa Sulafat nos temas com pacote completo e mantém a revisão em áudio", async () => {
    const question = classOneQuiz("1.2", "mz")[0];
    if (!question) throw new Error("Missing review question");
    render(<ClassOneReview questions={[question]} locale="mz" />);
    expect(voiceScope()).toBe("greetings");
    fireEvent.click(screen.getByRole("button", { name: "Começar revisão" }));
    await waitFor(() => expect(screen.getByTestId("quiz-audio-only")).toBeInTheDocument());
    expect(voiceScope()).toBe("greetings");
  });
});
