import { useEffect, useRef, useState } from 'react';
import { Timer } from 'lucide-react';
import { repetitionCue } from '@/lib/repetition-clock';

export function ClassOneRepetition({ seconds, paused, onEnd }: { seconds: number; paused: boolean; onEnd: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const left = useRef(seconds * 1000);
  const displayed = useRef(seconds);
  const end = useRef(onEnd);
  end.current = onEnd;
  useEffect(() => {
    if (paused) return;
    let last = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      // Hidden tabs do not silently use up the learner's speaking time.
      if (!document.hidden) left.current = Math.max(0, left.current - (now - last));
      last = now;
      const next = Math.ceil(left.current / 1000);
      if (displayed.current !== next && next > 0) repetitionCue();
      displayed.current = next;
      setRemaining(next);
      if (left.current === 0) {
        clearInterval(id);
        repetitionCue(true);
        end.current();
      }
    }, 50);
    return () => clearInterval(id);
  }, [paused]);
  return <div className="mt-3 flex items-center justify-center gap-4 rounded-lg border border-primary/25 bg-secondary px-4 py-3 text-secondary-foreground" role="timer" aria-label="Tempo para repetir sem microfone">
    <Timer className="h-8 w-8 text-primary" />
    <div><p className="font-display text-lg font-bold">Agora é a tua vez</p><p className="text-sm">{paused ? 'Em pausa' : 'Repete em voz alta'}</p></div>
    <span className="w-14 text-center font-mono text-4xl font-extrabold tabular-nums">{remaining}</span>
  </div>;
}
