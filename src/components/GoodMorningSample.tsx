import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Captions,
  CaptionsOff,
  Check,
  LoaderCircle,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoodMorningBoard } from "@/components/GoodMorningBoard";
import {
  captionWords,
  loadMorningAudio,
  morningFrame,
  MORNING_DURATION,
} from "@/lib/good-morning-sample";

const stamp = (time: number) => `0:${Math.floor(time).toString().padStart(2, "0")}`;

export function GoodMorningSample() {
  const audio = useRef<HTMLAudioElement>(null);
  const [source, setSource] = useState("");
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [muted, setMuted] = useState(false);
  const [subtitles, setSubtitles] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [reduced, setReduced] = useState(false);
  const frame = morningFrame(time);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    let alive = true;
    let objectUrl = "";
    setError("");
    void loadMorningAudio()
      .then(({ blob, saved: cached }) => {
        if (!alive) return;
        objectUrl = URL.createObjectURL(blob);
        setSource(objectUrl);
        setSaved(cached);
      })
      .catch((reason: unknown) => {
        if (alive)
          setError(
            reason instanceof Error
              ? reason.message
              : "Não foi possível carregar a voz. Tenta novamente.",
          );
      });
    return () => {
      alive = false;
      audio.current?.pause();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [attempt]);
  useEffect(() => {
    if (!playing) return;
    let id = 0;
    const tick = () => {
      setTime(audio.current?.currentTime ?? 0);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  useEffect(() => {
    const pauseHidden = () => {
      if (document.hidden) audio.current?.pause();
    };
    document.addEventListener("visibilitychange", pauseHidden);
    return () => document.removeEventListener("visibilitychange", pauseHidden);
  }, []);

  async function toggle() {
    const player = audio.current;
    if (!player || !source) return;
    if (!player.paused) {
      player.pause();
      return;
    }
    if (player.ended || frame.finished) {
      player.currentTime = 0;
      setTime(0);
    }
    try {
      await player.play();
      setStarted(true);
      setError("");
    } catch {
      setError("Não foi possível iniciar o áudio. Toca novamente para ouvir.");
    }
  }
  function seek(next: number) {
    const player = audio.current;
    if (!player) return;
    player.currentTime = next;
    setTime(next);
    setStarted(true);
  }

  return (
    <main className="morning-sample min-h-svh">
      <div className="morning-container">
        <header className="morning-header">
          <Button asChild variant="ghost" size="icon" title="Voltar ao NanoLingo">
            <Link to="/" aria-label="Voltar ao NanoLingo">
              <ArrowLeft />
            </Link>
          </Button>
          <span className="font-display text-xl font-bold">
            NanoLingo<span className="morning-header-dot">.</span>
          </span>
          <span className="morning-sample-label">Amostra de aula</span>
        </header>
        <section aria-labelledby="morning-title" className="morning-lesson">
          <div className="morning-heading">
            <div>
              <p className="morning-eyebrow">
                1ª CLASSE <span> / </span> TEMA 1 · CUMPRIMENTOS
              </p>
              <h1 id="morning-title">
                Good morning
                <span className="morning-title-sun">
                  <Sun aria-hidden="true" />
                </span>
              </h1>
            </div>
            <span className="morning-voice">Professora Ava</span>
          </div>
          <div className="morning-stage" data-playing={playing} data-time={time.toFixed(2)}>
            <GoodMorningBoard time={time} poster={!started} reduced={reduced} />
            <div className="morning-vignette" aria-hidden="true" />
            {subtitles && started && frame.caption && (
              <p
                key={frame.caption.start}
                className="morning-caption"
                data-place={frame.caption.place}
                data-english={frame.caption.english ? "true" : undefined}
                aria-live="off"
              >
                {captionWords(frame.caption, time).map((word, i) => (
                  <span
                    key={i}
                    style={{ marginInline: "0.14em" }}
                    className="morning-word"
                    data-state={word.state}
                    data-key={word.key ? "true" : undefined}
                  >
                    {word.text}
                  </span>
                ))}
              </p>
            )}
            {!started && (
              <div className="morning-start">
                <Button
                  size="lg"
                  onClick={() => void toggle()}
                  disabled={!source}
                  className="morning-watch"
                >
                  {source ? <Play /> : <LoaderCircle className="animate-spin" />}{" "}
                  {source ? "Assistir à amostra" : "A preparar a voz…"}
                </Button>
              </div>
            )}
          </div>
          <div className="morning-controls">
            <Button
              variant="ghost"
              size="icon"
              aria-label={playing ? "Pausar" : frame.finished ? "Ver novamente" : "Reproduzir"}
              title={playing ? "Pausar" : "Reproduzir"}
              disabled={!source}
              onClick={() => void toggle()}
            >
              {playing ? <Pause /> : <Play />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Recomeçar"
              title="Recomeçar"
              disabled={!source}
              onClick={() => seek(0)}
            >
              <RotateCcw />
            </Button>
            <label className="morning-progress">
              <span className="sr-only">Progresso da aula</span>
              <input
                type="range"
                min="0"
                max={MORNING_DURATION}
                step="0.01"
                value={time}
                disabled={!source}
                onChange={(event) => seek(Number(event.target.value))}
                aria-label="Progresso da aula"
              />
            </label>
            <span className="morning-time">
              {stamp(time)} <span>/ {stamp(MORNING_DURATION)}</span>
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-pressed={subtitles}
              aria-label={subtitles ? "Desligar legenda" : "Ligar legenda"}
              title={subtitles ? "Desligar legenda" : "Ligar legenda"}
              onClick={() => setSubtitles(!subtitles)}
            >
              {subtitles ? <Captions /> : <CaptionsOff />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={muted ? "Ativar som" : "Silenciar"}
              title={muted ? "Ativar som" : "Silenciar"}
              onClick={() => setMuted(!muted)}
            >
              {muted ? <VolumeX /> : <Volume2 />}
            </Button>
          </div>
          {error && (
            <div className="morning-error" role="alert">
              <p>{error}</p>
              <Button variant="outline" onClick={() => setAttempt((n) => n + 1)}>
                Tentar novamente
              </Button>
            </div>
          )}
          <footer className="morning-footer">
            <span>
              Good morning <span>·</span> Bom dia
            </span>
            <span>
              {saved ? (
                <>
                  <Check size={14} /> Áudio guardado neste dispositivo
                </>
              ) : source ? (
                "Áudio pronto"
              ) : (
                ""
              )}
            </span>
          </footer>
        </section>
        <audio
          ref={audio}
          src={source || undefined}
          muted={muted}
          preload="auto"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => {
            setPlaying(false);
            setTime(MORNING_DURATION);
          }}
          onSeeked={() => setTime(audio.current?.currentTime ?? 0)}
          onError={() => {
            if (source) {
              setPlaying(false);
              setError("Não foi possível reproduzir a voz. Tenta novamente.");
            }
          }}
        />
      </div>
    </main>
  );
}
