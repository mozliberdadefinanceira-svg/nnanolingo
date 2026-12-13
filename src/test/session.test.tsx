import { act, cleanup, fireEvent, render as renderView, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Session, lessonSteps, step } from "@/components/Session";
import { gradeName, type Word } from "@/lib/content";
import { DEFAULT_PERSONAL_ITEMS } from "@/lib/personal";
import * as speech from "@/lib/speech";
import { DEFAULT, update } from "@/lib/progress";
import { accountKey } from "@/lib/local-account";

const word: Word = { id: "test-hello", en: "Hello", pt: "Olá" };

function render(ui: Parameters<typeof renderView>[0]) {
  const result = renderView(ui);
  // Unsupported browsers now offer offline recording first: explicitly choose keyboard practice.
  const keyboard = screen.queryByRole("button", { name: "Usar teclado" });
  if (keyboard) fireEvent.click(keyboard);
  return result;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

function writtenAnswer() {
  const keyboard = screen.queryByRole("button", { name: "Usar teclado" });
  if (keyboard) fireEvent.click(keyboard);
  const link = screen.queryByRole("button", { name: "Prefiro escrever" });
  if (link) fireEvent.click(link);
  return screen.getByLabelText("Resposta escrita");
}

describe("guided spoken lesson", () => {
  it.each([
    ["personal-bed", "sayEn", "a bad"], ["personal-bed", "sayPt", "a calma"],
    ["personal-key", "inverted", "the ki"], ["personal-key", "listen", "uma xave"],
  ] as const)("accepts short personal answers in %s / %s", (id, type, heard) => {
    const item = DEFAULT_PERSONAL_ITEMS.find((value) => value.id === id);
    if (!item) throw new Error(`Missing item ${id}`);
    render(<Session handsFree={false} initial={[step(type, item)]} onFinish={() => {}} />);
    fireEvent.change(writtenAnswer(), { target: { value: heard } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(JSON.parse(localStorage.getItem(accountKey("nanolingo:v1")) ?? "{}").words[id].correct).toBeGreaterThan(0);
  });
  it("starts every expression with active English and Portuguese speaking, without a passive intro", () => {
    const steps = lessonSteps([word]);

    expect(steps[0]?.type).toBe("sayEn");
    expect(steps.filter((item) => item.type === "sayPt")).toHaveLength(0);
    expect(steps).toHaveLength(3);
    expect(steps.some((item) => (item.type as string) === "intro")).toBe(false);
  });

  it("confirms what was said in English, then moves to the Portuguese meaning without a tap", async () => {
    render(<Session handsFree={false} initial={[step("sayEn", word), step("sayPt", word)]} onFinish={() => {}} />);

    expect(screen.getAllByText("Hello").length).toBeGreaterThan(0);
    expect(screen.getByText("Olá")).toBeInTheDocument();
    expect(screen.queryByText("Percebi, continuar")).not.toBeInTheDocument();

    fireEvent.change(writtenAnswer(), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    expect(screen.getByText("Você disse:")).toBeInTheDocument();
    expect(screen.getByText("“Hello”")).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: "Continuar" })).not.toBeInTheDocument();
    expect(await screen.findByText("O que significa em português?", {}, { timeout: 4000 })).toBeInTheDocument();
    // The new step's microphone check finishes in an effect; wait for the written answer field.
    fireEvent.change(await screen.findByLabelText("Resposta escrita"), { target: { value: "Olá" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    expect(screen.getByText("“Olá”")).toBeInTheDocument();
  });

  it("shows a bright language cue beside the response control", () => {
    render(<Session handsFree={false} initial={[step("sayEn", word)]} onFinish={() => {}} />);

    expect(screen.getByRole("status")).toHaveTextContent("Fale em Inglês");
    expect(screen.getByRole("status")).toHaveTextContent("🇺🇸");
    expect(screen.queryByText("Não consigo falar agora — saltar")).not.toBeInTheDocument();
  });

  it("keeps a teaching mistake on the same word without recording a failure", () => {
    render(<Session handsFree={false} initial={[step("sayEn", word), step("sayPt", word)]} onFinish={() => {}} />);

    fireEvent.change(writtenAnswer(), { target: { value: "Goodbye" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));

    expect(screen.getByText("Quase lá!")).toBeInTheDocument();
    expect(screen.getByText(/Quase lá! Errar é treinar|Foi por pouco|Tudo bem errar/)).toBeInTheDocument();
    expect(localStorage.getItem(accountKey("nanolingo:v1"))).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(screen.getAllByText("Hello").length).toBeGreaterThan(0);
    expect(screen.queryByText("O que significa em português?")).not.toBeInTheDocument();
  });

  it("records a test mistake, shows the correction and lets the learner try again", () => {
    render(<Session handsFree={false} initial={[step("listen", word), step("inverted", word)]} onFinish={() => {}} />);

    fireEvent.change(writtenAnswer(), { target: { value: "Boa noite" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    // First miss: shows what was heard, hides the answer, allows a second try.
    expect(screen.getByText(/Quase lá! Errar é treinar|Foi por pouco|Tudo bem errar/)).toBeInTheDocument();
    expect(screen.queryByText("Resposta correta")).not.toBeInTheDocument();
    expect(localStorage.getItem(accountKey("nanolingo:v1"))).toBeNull();

    fireEvent.change(writtenAnswer(), { target: { value: "Boa noite" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.getByText("Resposta correta")).toBeInTheDocument();
    expect(localStorage.getItem(accountKey("nanolingo:v1"))).toContain('"status":"red"');

    fireEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(screen.getByText("Ouve e diz em português")).toBeInTheDocument();
  });

  it("counts a nearly identical attempt as correct without a confirmation round", () => {
    render(<Session handsFree={false} initial={[step("inverted", word)]} onFinish={() => {}} />);
    fireEvent.change(writtenAnswer(), { target: { value: "Hellong" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.queryByText("Você tentava dizer qual destas?")).not.toBeInTheDocument();
    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
  });

  it("treats an unrelated answer as a miss without offering options", () => {
    render(<Session handsFree={false} initial={[step("inverted", word)]} onFinish={() => {}} />);
    fireEvent.change(writtenAnswer(), { target: { value: "Good morning" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.queryByText("Você tentava dizer qual destas?")).not.toBeInTheDocument();
    expect(screen.getByText(/Quase lá! Errar é treinar|Foi por pouco|Tudo bem errar/)).toBeInTheDocument();
  });

  it("marks a word for confirmation even when the second try is correct", async () => {
    const onFinish = vi.fn();
    render(<Session handsFree={false} initial={[step("inverted", word)]} onFinish={onFinish} />);
    fireEvent.change(writtenAnswer(), { target: { value: "Good morning" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    fireEvent.change(writtenAnswer(), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ correct: 1, struggledIds: [word.id] })), { timeout: 4000 });
  });

  it("ends a topic exam after the single recovery appearance still fails", async () => {
    const onFinish = vi.fn();
    render(<Session handsFree={false} topicExam initial={[step("inverted", word)]} onFinish={onFinish} />);
    const miss = () => {
      fireEvent.change(writtenAnswer(), { target: { value: "Good morning" } });
      fireEvent.click(screen.getByRole("button", { name: "OK" }));
    };
    miss(); miss();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    miss(); miss();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ correct: 0, total: 1 })), { timeout: 4000 });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it("counts a recovered topic-exam question once when its later answer is correct", async () => {
    const onFinish = vi.fn();
    render(<Session handsFree={false} topicExam initial={[step("inverted", word)]} onFinish={onFinish} />);
    fireEvent.change(writtenAnswer(), { target: { value: "Good morning" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    fireEvent.change(writtenAnswer(), { target: { value: "Good morning" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    fireEvent.change(writtenAnswer(), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ correct: 1, total: 1 })), { timeout: 4000 });
  });
});

describe("regional grade names", () => {
  it("uses Classe in Mozambique and Série in Brazil", () => {
    expect(gradeName(1, "mz")).toBe("1ª Classe");
    expect(gradeName(10, "br")).toBe("10ª Série");
  });
});

describe("Portuguese meaning audio", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    update(() => ({ ...DEFAULT }));
  });

  it("keeps spoken lesson guidance on later visits after presentations are seen", () => {
    vi.useFakeTimers();
    update(() => ({ ...DEFAULT, guidesSeen: ["page:/licao/class", "page:/missao"] }));
    const sequence = vi.spyOn(speech, "speakSequence").mockReturnValue(() => {});
    const first = render(<Session handsFree={false} initial={[step("sayEn", word)]} onFinish={() => {}} />);
    vi.advanceTimersByTime(250);
    first.unmount();
    render(<Session handsFree={false} initial={[step("sayEn", word)]} onFinish={() => {}} />);
    vi.advanceTimersByTime(250);
    expect(sequence).toHaveBeenCalledTimes(2);
    expect(sequence).toHaveBeenLastCalledWith(expect.arrayContaining([{ text: "Hello", lang: "en-US" }]));
  });

  it.each([
    ["mz", "pt-PT", "Telemóvel"],
    ["br", "pt-BR", "Celular"],
  ] as const)("teaches and replays the Portuguese meaning for %s", (locale, lang, translation) => {
    vi.useFakeTimers();
    update(() => ({ ...DEFAULT, locale }));
    const speak = vi.spyOn(speech, "speak").mockImplementation(() => {});
    const sequence = vi.spyOn(speech, "speakSequence").mockReturnValue(() => {});
    const phone: Word = { id: "test-phone", en: "Cell phone", pt: "Telemóvel", br: "Celular" };
    render(<Session handsFree={false} initial={[step("sayEn", phone), step("sayPt", phone)]} onFinish={() => {}} />);
    vi.advanceTimersByTime(250);
    expect(sequence).toHaveBeenLastCalledWith(expect.arrayContaining([{ text: "Cell phone", lang: "en-US" }]));

    fireEvent.change(writtenAnswer(), { target: { value: "Cell phone" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    act(() => { sequence.mock.calls.forEach((call) => call[1]?.onEnd?.()); vi.advanceTimersByTime(1300); });
    speak.mockClear(); sequence.mockClear();
    act(() => { vi.advanceTimersByTime(250); });
    const meaning = sequence.mock.lastCall?.[0] ?? [];
    expect(meaning.map((part) => part.text)).toContain(translation);
    expect(meaning.every((part) => part.lang === lang)).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: /^Ouvir$/ }));
    expect(speak).toHaveBeenLastCalledWith(translation, { lang });
    fireEvent.click(screen.getByRole("button", { name: /^Lento$/ }));
    expect(speak).toHaveBeenLastCalledWith(translation, { lang, slow: true });
    expect(speak.mock.calls.some(([text]) => text.includes("Cell phone"))).toBe(false);
  });

  it("cancels pending English audio when moving quickly to sayPt", () => {
    vi.useFakeTimers();
    const speak = vi.spyOn(speech, "speak").mockImplementation(() => {});
    const sequence = vi.spyOn(speech, "speakSequence").mockReturnValue(() => {});
    render(<Session handsFree={false} initial={[step("sayEn", word), step("sayPt", word)]} onFinish={() => {}} />);
    fireEvent.change(writtenAnswer(), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    vi.advanceTimersByTime(250);
    act(() => { sequence.mock.calls.forEach((call) => call[1]?.onEnd?.()); vi.advanceTimersByTime(1300); });
    act(() => { vi.advanceTimersByTime(250); });
    const meaning = sequence.mock.lastCall?.[0] ?? [];
    expect(meaning.map((part) => part.text)).toContain("Olá");
    expect(meaning.every((part) => part.lang === "pt-PT")).toBe(true);
    expect(speak).not.toHaveBeenCalled();
  });
});

describe("Não posso falar agora", () => {
  it("answers by tapping instead of the microphone and advances on the right choice", async () => {
    update((q) => ({ ...q, noMic: true }));
    render(<Session handsFree initial={[step("sayPt", word), step("sayEn", word)]} onFinish={() => {}} />);
    expect(screen.queryByLabelText("Falar")).not.toBeInTheDocument();
    expect(screen.queryByLabelText("Resposta escrita")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Olá" }));
    expect(screen.getByText("Muito bem!")).toBeInTheDocument();
    expect(await screen.findByText("Toca na palavra em inglês", {}, { timeout: 4000 })).toBeInTheDocument();
  });
  it("counts a wrong tap as a miss", () => {
    update((q) => ({ ...q, noMic: true }));
    render(<Session handsFree initial={[step("inverted", word)]} onFinish={() => {}} />);
    const wrong = screen.getAllByRole("button").find((b) => b.textContent && b.textContent !== "Hello" && !b.getAttribute("aria-label") && /^[A-Za-z' ]+$/.test(b.textContent) && b.closest(".grid"));
    if (!wrong) throw new Error("No wrong option");
    fireEvent.click(wrong);
    expect(screen.getByText("Resposta correta")).toBeInTheDocument();
  });
  it("keeps a one-word daily exercise to that word and accepts a written answer", async () => {
    update((q) => ({ ...q, noMic: true }));
    const onFinish = vi.fn();
    render(<Session handsFree initial={[step("inverted", word)]} choiceWords={[word]} onFinish={onFinish} />);
    expect(screen.getByText("Escreve a expressão em inglês")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Goodbye" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Resposta escrita"), { target: { value: "Hello" } });
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await vi.waitFor(() => expect(onFinish).toHaveBeenCalledWith(expect.objectContaining({ correct: 1, total: 1 })), { timeout: 4000 });
  });
});
