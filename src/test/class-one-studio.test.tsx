import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ClassOneLesson } from "@/components/ClassOneLesson";
import { ClassOneStudio } from "@/components/ClassOneStudio";
import {
  classOneStudioCues,
  classOneStudioFrame,
  studioCaptionWords,
} from "@/lib/class-one-studio";
import { classOneBlocks, classOneTopics } from "@/lib/class-one-lessons";
import * as speech from "@/lib/speech";

beforeEach(() => {
  localStorage.clear();
  vi.spyOn(speech, "speak").mockImplementation(() => {});
  vi.spyOn(speech, "pauseSpeech").mockImplementation(() => {});
  vi.spyOn(speech, "resumeSpeech").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("estúdio visual dos dez temas", () => {
  it("cobre cada explicação dos 10 temas com legendas posicionadas e palavras-chave", () => {
    const topics = classOneTopics();
    expect(topics).toHaveLength(10);
    for (const topic of topics) {
      const blocks = classOneBlocks(topic.id, "mz");
      expect(blocks.length).toBeGreaterThan(0);
      for (const block of blocks) {
        const cues = classOneStudioCues(block.parts);
        expect(cues.map((cue) => cue.text).join(" ").split(/\s+/)).toEqual(block.parts.map((part) => part.text).join(" ").split(/\s+/));
        expect(cues.every((cue) => cue.text.split(/\s+/).length <= 6)).toBe(true);
        expect(cues.every((cue) => cue.end > cue.start)).toBe(true);
        expect(cues.every((cue) => cue.place === cue.speaker)).toBe(true);
        expect(cues.some((cue) => cue.keys.length > 0)).toBe(true);
      }
    }
  });

  it("renderiza o palco vetorial e a legenda em cada um dos 10 temas", () => {
    for (const topic of classOneTopics()) {
      const block = classOneBlocks(topic.id, "mz")[0];
      if (!block) throw new Error("Missing teaching block");
      const firstCue = classOneStudioCues(block.parts)[0];
      if (!firstCue) throw new Error("Missing caption timing");
      const { container, unmount } = render(
        <ClassOneStudio
          topicId={topic.id}
          title={block.title}
          eyebrow={`Tema ${topic.id}`}
          scene={block.scene}
          parts={block.parts}
          elapsed={firstCue.start + 0.05}
          duration={20}
          paused={false}
          subtitles
          showProgress
          onTogglePause={() => {}}
          onReplay={() => {}}
          onToggleSubtitles={() => {}}
          onToggleProgress={() => {}}
        />,
      );
      expect(container.querySelector(`[data-studio-topic="${topic.id}"]`)).not.toBeNull();
      expect(container.querySelector("svg.studio-scene")).not.toBeNull();
      expect(container.querySelector('[data-testid="class-one-caption"]')).not.toBeNull();
      unmount();
    }
  });

  it("destaca as palavras na ordem da fala e conserva o avanço dentro dos limites", () => {
    const topic = classOneTopics()[0]!;
    const parts = classOneBlocks(topic.id, "mz")[0]!.parts;
    const cues = classOneStudioCues(parts, 20);
    const cue = cues[1]!;
    const words = studioCaptionWords(cue, 0.1);
    expect(words[0]?.state).toBe("active");
    expect(words.at(-1)?.state).toBe("pending");
    expect(studioCaptionWords(cue, cue.end - cue.start).every((word) => word.state === "spoken")).toBe(true);
    expect(classOneStudioFrame(parts, -2, 20).progress).toBe(0);
    expect(classOneStudioFrame(parts, 22, 20).progress).toBe(1);
  });

  it("liga/desliga legenda e progresso e oferece pausa sem alterar a aula", async () => {
    vi.spyOn(speech, "speakSequence").mockImplementation((_parts, callbacks) => {
      queueMicrotask(() => callbacks?.onProgress?.({ elapsed: 0.5, duration: 20 }));
      return () => {};
    });
    const topic = classOneTopics()[0]!;
    render(<ClassOneLesson topic={topic} locale="mz" returning={false} onFinish={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Começar aula com voz" }));
    expect(await screen.findByTestId("class-one-caption")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Desligar legenda" }));
    expect(screen.queryByTestId("class-one-caption")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Ligar legenda" }));
    expect(screen.getByTestId("class-one-caption")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Pausar explicação" }));
    expect(screen.getByRole("button", { name: "Continuar explicação" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar explicação" }));
    expect(screen.getByRole("button", { name: "Pausar explicação" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Ocultar barra de progresso" }));
    expect(screen.queryByRole("progressbar", { name: "Progresso da explicação" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mostrar barra de progresso" }));
    expect(screen.getByRole("progressbar", { name: "Progresso da explicação" })).toBeTruthy();
  });
});
