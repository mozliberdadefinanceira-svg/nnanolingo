import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FOUNDATION_SENTENCE_RETRY } from "@/lib/foundation-lessons";
import { normalize } from "@/lib/speech";

/** A deterministic word bank: no random layout jump and no answer chosen for the learner. */
export function sentenceWordBank(sentence: string): string[] {
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return words;
  const shifted = [...words.slice(1), words[0]!];
  return shifted.every((word, index) => word === words[index]) ? [...words].reverse() : shifted;
}

export function sentenceOrderMatches(sentence: string, built: string[]): boolean {
  return normalize(built.join(" ")) === normalize(sentence);
}

export function SentenceOrder({
  sentence,
  onSolved,
}: {
  sentence: string;
  onSolved: () => void;
}) {
  const bank = useMemo(() => sentenceWordBank(sentence), [sentence]);
  const [available, setAvailable] = useState<number[]>([]);
  const [built, setBuilt] = useState<number[]>([]);
  const [wrong, setWrong] = useState(false);

  useEffect(() => {
    setAvailable(bank.map((_, index) => index));
    setBuilt([]);
    setWrong(false);
  }, [bank]);

  const clear = () => {
    setAvailable(bank.map((_, index) => index));
    setBuilt([]);
    setWrong(false);
  };
  const verify = () => {
    const words = built.map((index) => bank[index] ?? "");
    if (!sentenceOrderMatches(sentence, words)) {
      setWrong(true);
      return;
    }
    setWrong(false);
    onSolved();
  };

  return (
    <div className="flex flex-col gap-3" data-sentence-order={sentence}>
      <div className="min-h-16 rounded-2xl border-2 border-dashed border-primary/35 bg-card px-3 py-3 text-center font-display text-lg font-bold" aria-live="polite">
        {built.length ? built.map((index) => bank[index]).join(" ") : "Toca nas palavras para formar a frase"}
      </div>
      <div className="flex flex-wrap justify-center gap-2" aria-label="Palavras para ordenar">
        {available.map((index) => (
          <Button
            key={`${bank[index]}-${index}`}
            type="button"
            variant="secondary"
            className="h-auto min-h-10 whitespace-normal px-3 py-2"
            onClick={() => {
              setAvailable((current) => current.filter((item) => item !== index));
              setBuilt((current) => [...current, index]);
              setWrong(false);
            }}
          >
            {bank[index]}
          </Button>
        ))}
      </div>
      {wrong && <p role="alert" className="text-center text-sm font-semibold text-accent-foreground">{FOUNDATION_SENTENCE_RETRY}</p>}
      <div className="grid grid-cols-2 gap-2">
        <Button type="button" variant="outline" onClick={clear} disabled={!built.length}>
          <RotateCcw /> Limpar
        </Button>
        <Button type="button" onClick={verify} disabled={available.length > 0}>
          <Check /> Verificar frase
        </Button>
      </div>
    </div>
  );
}
