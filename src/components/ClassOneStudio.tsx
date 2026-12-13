import { useEffect, useState } from "react";
import { Captions, CaptionsOff, Pause, Play, RotateCcw, SlidersHorizontal } from "lucide-react";
import { ClassOneStudioScene } from "@/components/ClassOneStudioScene";
import { Button } from "@/components/ui/button";
import { classOneStudioFrame, studioCaptionWords } from "@/lib/class-one-studio";
import type { Scene } from "@/lib/class-one-lessons";
import type { SpokenPart } from "@/lib/speech";
import { voiceClip } from "@/lib/voice-audio";

export function ClassOneStudio({
  topicId,
  title,
  eyebrow,
  scene,
  parts,
  elapsed,
  duration,
  paused,
  subtitles,
  showProgress,
  onTogglePause,
  onReplay,
  onToggleSubtitles,
  onToggleProgress,
}: {
  topicId: string;
  title: string;
  eyebrow: string;
  scene: Scene;
  parts: SpokenPart[];
  elapsed: number;
  duration: number;
  paused: boolean;
  subtitles: boolean;
  showProgress: boolean;
  onTogglePause: () => void;
  onReplay: () => void;
  onToggleSubtitles: () => void;
  onToggleProgress: () => void;
}) {
  const [fallbackElapsed, setFallbackElapsed] = useState(0);
  const recordedClock = parts.length > 0 && parts.every(part => voiceClip([part]));
  useEffect(() => setFallbackElapsed(0), [parts]);
  useEffect(() => {
    if (paused || elapsed > 0 || recordedClock) return;
    let frameId = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      setFallbackElapsed((value) => Math.min(duration || 1, value + delta));
      frameId = requestAnimationFrame(tick);
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [paused, elapsed > 0, duration, parts, recordedClock]);
  const visibleElapsed = recordedClock || elapsed > 0 ? elapsed : fallbackElapsed;
  const frame = classOneStudioFrame(parts, visibleElapsed, duration);
  const cue = frame.cue;
  const speaker = cue?.speaker ?? "teacher";
  // The latest English word stays on screen while the explanation continues.
  const highlight = (() => {
    const upTo = cue ? cue.index : frame.beat;
    for (let i = Math.min(upTo, parts.length - 1); i >= 0; i--) {
      const part = parts[i];
      if (part?.lang.startsWith("en")) return { en: part.text, pt: part.translation };
    }
    return undefined;
  })();
  const englishWords = new Set(parts.filter(part => part.lang.startsWith("en")).flatMap(part => part.text.toLowerCase().replace(/[^a-z' ]/g, "").split(/\s+/)).filter(Boolean));
  return (
    <section className="class-one-studio" aria-label={`Estúdio da aula: ${title}`} data-studio-topic={topicId}>
      <div className="studio-heading">
        <div>
          <p className="morning-eyebrow">{eyebrow}</p>
          <h2>{title}</h2>
        </div>
        <span className="studio-live"><i aria-hidden="true" />{paused ? "Em pausa" : "Aula em estúdio"}</span>
      </div>
      <div className="morning-stage studio-stage" data-speaking={!paused}>
        <ClassOneStudioScene
          key={`${topicId}-${title}`}
          scene={scene}
          topicId={topicId}
          title={title}
          time={visibleElapsed}
          localTime={visibleElapsed}
          speaking={!paused && !!cue}
          speaker={speaker}
        />
        <div className="morning-vignette" aria-hidden="true" />
        {highlight && (
          <div key={highlight.en} className="studio-highlight" data-testid="class-one-highlight">
            <p className="studio-highlight-flag">🇺🇸 inglês</p>
            <p className="studio-highlight-en">{highlight.en}</p>
            {highlight.pt && <p className="studio-highlight-pt">= {highlight.pt}</p>}
          </div>
        )}
        {subtitles && cue && (
          <p
            key={`${cue.index}-${cue.start}`}
            className="studio-balloon"
            data-speaker={cue.speaker}
            data-english={cue.english ? "true" : undefined}
            aria-live="off"
            data-testid="class-one-caption"
          >
            {studioCaptionWords(cue, frame.localTime).map((word, index) => (
                <span key={`${word.text}-${index}`} className="morning-word" data-state={word.state} data-key={word.key || (!cue.english && englishWords.has(word.text.toLowerCase().replace(/[^a-z']/g, ""))) ? "true" : undefined}>
                {word.text}{" "}
              </span>
            ))}
          </p>
        )}
        {paused && <div className="studio-paused-badge"><Pause size={15} /> Explicação em pausa</div>}
      </div>
      <div className="morning-controls studio-controls">
        <Button type="button" variant="ghost" size="icon" onClick={onTogglePause} aria-label={paused ? "Continuar explicação" : "Pausar explicação"} title={paused ? "Continuar" : "Pausar"}>
          {paused ? <Play /> : <Pause />}
        </Button>
        <Button type="button" variant="ghost" size="icon" onClick={onReplay} aria-label="Ouvir explicação de novo" title="Ouvir de novo"><RotateCcw /></Button>
        {showProgress && (
          <div className="studio-progress-track" role="progressbar" aria-label="Progresso da explicação" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(frame.progress * 100)}>
            <span style={{ transform: `scaleX(${frame.progress})` }} />
          </div>
        )}
        <span className="studio-beat">{Math.min(frame.beat + 1, parts.length)} / {parts.length}</span>
        <Button type="button" variant="ghost" size="icon" aria-pressed={showProgress} onClick={onToggleProgress} aria-label={showProgress ? "Ocultar barra de progresso" : "Mostrar barra de progresso"} title="Barra de progresso"><SlidersHorizontal /></Button>
        <Button type="button" variant="ghost" size="icon" aria-pressed={subtitles} onClick={onToggleSubtitles} aria-label={subtitles ? "Desligar legenda" : "Ligar legenda"} title={subtitles ? "Desligar legenda" : "Ligar legenda"}>
          {subtitles ? <Captions /> : <CaptionsOff />}
        </Button>
      </div>
    </section>
  );
}
