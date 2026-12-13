import { useEffect, useRef, useState } from "react";
import { ExternalLink, Headphones, Pause, Play } from "lucide-react";
import { speakSequence } from "@/lib/speech";
import type { ListeningActivity } from "@/lib/skills/spec";
import { Button } from "@/components/ui/button";
import { ComprehensionQuestions } from "./ComprehensionQuestions";

export function ListeningPractice({ activity }: { activity: ListeningActivity }) {
  const [playing, setPlaying] = useState(false);
  const stopSpeech = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => { stopSpeech.current?.(); }, []);

  const toggle = () => {
    if (playing) {
      stopSpeech.current?.();
      stopSpeech.current = undefined;
      setPlaying(false);
      return;
    }
    if (!activity.script) return;
    setPlaying(true);
    stopSpeech.current = speakSequence(
      activity.script.split("\n").filter(Boolean).map((text) => ({ text, lang: "en-US", natural: true })),
      { onEnd: () => setPlaying(false), onError: () => setPlaying(false) },
    );
  };

  return (
    <div>
      <section className="rounded-3xl border-2 border-primary/20 bg-card p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10"><Headphones className="h-6 w-6 text-primary" /></span>
          <div className="min-w-0"><h2 className="font-display text-2xl font-bold">{activity.title}</h2><p className="mt-1 text-sm font-semibold text-primary">{activity.duration}</p></div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{activity.instructions}</p>
        {activity.recording ? (
          <div className="mt-4 rounded-2xl bg-background p-3">
            <audio controls preload="none" src={activity.recording.url} className="w-full" aria-label={activity.recording.title}>O teu navegador não consegue abrir este áudio.</audio>
            <p className="mt-3 text-sm font-semibold">{activity.recording.title}</p>
            <p className="mt-1 text-xs text-muted-foreground">{activity.recording.creator} · domínio público</p>
            <p className="mt-1 text-xs text-muted-foreground">Transmissão da fonte original; esta gravação precisa de internet.</p>
            <a href={activity.recording.sourceUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary underline">Abrir fonte e créditos<ExternalLink className="h-3 w-3" /></a>
          </div>
        ) : (
          <Button type="button" className="mt-4 w-full py-6" onClick={toggle} disabled={!activity.script}>
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}{playing ? "Parar audição" : "Começar audição"}
          </Button>
        )}
        {activity.transcript || activity.script ? (
          <details className="mt-4 rounded-2xl bg-secondary/60 p-3">
            <summary className="cursor-pointer text-sm font-bold">Transcrição / apoio depois de ouvir</summary>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{activity.transcript ?? activity.script}</p>
          </details>
        ) : null}
      </section>
      <ComprehensionQuestions questions={activity.questions} />
    </div>
  );
}
