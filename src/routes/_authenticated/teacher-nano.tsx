import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft, MessageCircle, Mic, PhoneOff, Send, Square, Sparkles, WalletCards } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { teacherRecordingWav } from "@/lib/teacher-nano-audio";
import { acquireMicrophone } from "@/lib/microphone";
import { AI_UPDATE_MESSAGE, INSUFFICIENT_LILAS_MESSAGE, lilasSupportLink } from "@/lib/lilas";
import { lilasOverviewQuery } from "@/lib/lilas-query";
import { useProgress } from "@/lib/progress";
import { useLiveVoice, type LiveEvent } from "@/hooks/use-live-voice";
import {
  consolidateTeacherNanoMemory,
  openTeacherNanoThread,
  teacherNanoSpeak,
  teacherNanoTurn,
} from "@/lib/teacher-nano.functions";

export const Route = createFileRoute("/_authenticated/teacher-nano")({
  head: () => ({
    meta: [
      { title: "Teacher Nano — NanoLingo" },
      { name: "description", content: "Fala inglês com o Teacher Nano: aprende ou conversa à vontade, por voz ou por texto." },
      { property: "og:title", content: "Teacher Nano — NanoLingo" },
      { property: "og:description", content: "O teu professor virtual de inglês: aprende, conversa e treina a pronúncia." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(lilasOverviewQuery),
  component: TeacherNano,
});

type Kind = "learn" | "chat";
type Mode = "premium" | "economy";
type Voice = "female" | "male";
type InputMode = "voice" | "text";
type Mood = "idle" | "listen" | "think" | "happy" | "talk";

type Turn = { role: "user" | "assistant"; text: string; audio?: string; audioMime?: string };

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) binary += String.fromCharCode(bytes[i] ?? 0);
  return btoa(binary);
}


function base64ToUrl(audio: string, mime: string) {
  const binary = atob(audio);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mime || "audio/mpeg" }));
}

export function TeacherNano() {
  const progress = useProgress();
  const { data: lilas } = useSuspenseQuery(lilasOverviewQuery);
  const queryClient = useQueryClient();
  const support = lilasSupportLink(lilas.supportNumber, "Olá, suporte NanoLingo. Preciso de ajuda com o Teacher Nano.");
  const [stage, setStage] = useState<"entry" | "room">("entry");
  const [kind, setKind] = useState<Kind>("learn");
  const [mode, setMode] = useState<Mode>("economy");
  const [voice, setVoice] = useState<Voice>("female");
  const [inputMode, setInputMode] = useState<InputMode>("voice");
  const [threadId, setThreadId] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mood, setMood] = useState<Mood>("idle");
  const [recording, setRecording] = useState(false);
  const [draft, setDraft] = useState("");
  const [ticket, setTicket] = useState("");

  const audioRef = useRef<HTMLAudioElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const releaseMicRef = useRef<(() => void) | null>(null);
  const objectUrls = useRef<string[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const levelNote = `Class level: ${progress.profile?.level || "not set"}; topics finished: ${progress.topicsDone.length}.`;

  // Premium: the tutor's live voice. The relay owns the session; this hook owns the media.
  const live = useLiveVoice({
    url: "/api/teacher-nano",
    ticket,
    onEvent: (event: LiveEvent) => {
      const delta = event["delta"];
      if (typeof delta !== "string" || !delta) return;
      if (event.type === "session.input_transcript.delta") {
        setTurns((previous) => {
          const last = previous[previous.length - 1];
          if (last?.role === "user") return [...previous.slice(0, -1), { ...last, text: last.text + delta }];
          return [...previous, { role: "user", text: delta }];
        });
      } else if (event.type === "session.output_transcript.delta") {
        setTurns((previous) => {
          const last = previous[previous.length - 1];
          if (last?.role === "assistant") return [...previous.slice(0, -1), { ...last, text: last.text + delta }];
          return [...previous, { role: "assistant", text: delta }];
        });
      }
    },
  });

  const remember = useCallback((url: string) => {
    objectUrls.current.push(url);
  }, []);

  useEffect(
    () => () => {
      objectUrls.current.forEach((u) => URL.revokeObjectURL(u));
      releaseMicRef.current?.();
    },
    [],
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, busy]);

  const play = useCallback(
    async (audio: string, mime: string) => {
      if (!audio || !audioRef.current) return;
      const url = base64ToUrl(audio, mime);
      remember(url);
      audioRef.current.src = url;
      try {
        await audioRef.current.play();
        setMood("talk");
      } catch {
        setMood("idle");
      }
    },
    [remember],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onEnd = () => setMood((m) => (m === "talk" ? "happy" : m));
    audio.addEventListener("ended", onEnd);
    return () => audio.removeEventListener("ended", onEnd);
  }, []);

  useEffect(() => {
    if (live.status === "connected") setMood("talk");
    if (live.status === "closed" || live.status === "idle") setMood("idle");
  }, [live.status]);

  const begin = useCallback(async () => {
    if (lilas.balance <= 0) {
      setError(INSUFFICIENT_LILAS_MESSAGE);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const opened = await openTeacherNanoThread({ data: { kind, mode, voice } });
      setThreadId(opened.threadId);
      setTurns([{ role: "assistant", text: opened.opening }]);
      setStage("room");
      if (mode === "premium") {
        const session = await supabase.auth.getSession();
        const token = session.data.session?.access_token;
        if (!token) throw new Error("Sessão não encontrada. Entra outra vez no NanoLingo.");
        setTicket(JSON.stringify({ access_token: token, thread_id: opened.threadId, kind, voice }));
        setMood("talk");
        return;
      }
      setMood("talk");
      const spoken = await teacherNanoSpeak({ data: { text: opened.opening, voice } });
      if (spoken.unavailable) setError(AI_UPDATE_MESSAGE);
      await play(spoken.audio, spoken.audioMime);
      setMood("idle");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível começar.");
      setMood("idle");
    } finally {
      setBusy(false);
    }
  }, [kind, mode, voice, play, lilas.balance]);

  // The ticket arrives one render late, so the call starts from an effect once it is set.
  useEffect(() => {
    if (!ticket || mode !== "premium" || stage !== "room") return;
    live.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticket, mode, stage]);

  const send = useCallback(
    async (text: string, audio?: string) => {
      if (!threadId || busy) return;
      setBusy(true);
      setError(null);
      setMood("think");
      try {
        const result = await teacherNanoTurn({
          data: { threadId, kind, mode, voice, text: audio ? undefined : text, audio, audioMime: "audio/wav", levelNote },
        });
        setTurns((previous) => [
          ...previous,
          { role: "user", text: result.userText },
          { role: "assistant", text: result.reply, audio: result.audio, audioMime: result.audioMime },
        ]);
        if (result.voiceUnavailable) setError(AI_UPDATE_MESSAGE);
        await queryClient.invalidateQueries({ queryKey: ["lilas-overview"] });
        await play(result.audio, result.audioMime);
      } catch (e) {
        setError(e instanceof Error ? e.message : AI_UPDATE_MESSAGE);
        await queryClient.invalidateQueries({ queryKey: ["lilas-overview"] });
      } finally {
        setBusy(false);
        setDraft("");
      }
    },
    [threadId, busy, kind, mode, voice, levelNote, play, queryClient],
  );

  const stopMic = useCallback(() => {
    recorderRef.current?.stop();
  }, []);

  const startMic = useCallback(async () => {
    if (busy || recording) return;
    setError(null);
    try {
      releaseMicRef.current?.();
      releaseMicRef.current = acquireMicrophone(() => recorderRef.current?.stop());
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        releaseMicRef.current?.();
        releaseMicRef.current = null;
        recorderRef.current = null;
        setRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        chunksRef.current = [];
        if (blob.size < 1000) {
          setError("A gravação ficou demasiado curta. Toca no microfone e fala um pouco mais.");
          setMood("idle");
          return;
        }
        try {
          const audio = toBase64(await teacherRecordingWav(blob));
          await send("", audio);
        } catch (error) {
          setError(error instanceof Error ? error.message : "Não consegui preparar a gravação. Tenta novamente.");
          setMood("idle");
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setMood("listen");
    } catch {
      setError("Não consegui abrir o microfone. Podes escrever a tua resposta em vez de falar.");
      setInputMode("text");
      setRecording(false);
      setMood("idle");
    }
  }, [busy, recording, send]);

  const leave = useCallback(async () => {
    if (mode === "premium") live.stop();
    if (threadId) {
      try {
        await consolidateTeacherNanoMemory({ data: { threadId } });
      } catch {
        // The conversation stays saved either way; only the summary is lost.
      }
    }
    setTicket("");
    setStage("entry");
    setThreadId(null);
    setTurns([]);
    setMood("idle");
  }, [threadId, mode, live]);

  return (
    <Shell guide={false} payments={false}>
      <audio ref={audioRef} />
      <audio ref={live.audioRef} />
      {stage === "entry" ? (
        <div className="flex flex-col gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h1 className="font-display text-3xl font-bold">🤖 Teacher Nano</h1>
              <p className="text-muted-foreground">O teu professor virtual de inglês. Aprende ou conversa.</p>
            </div>
            <Link to="/lilas" className="shrink-0 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold">
              🪙 Lilas: {lilas.balance}
            </Link>
          </div>

          <div className="grid gap-3">
            <button
              type="button"
              onClick={() => setKind("learn")}
              className={`rounded-3xl border p-4 text-left ${kind === "learn" ? "border-primary bg-secondary" : "border-border bg-card"}`}
            >
              <b className="block font-display text-lg">🎓 Aprender</b>
              <span className="text-sm text-muted-foreground">
                O professor ensina, começando na tua classe. Tens dúvidas, explicações e exercícios.
              </span>
            </button>
            <button
              type="button"
              onClick={() => setKind("chat")}
              className={`rounded-3xl border p-4 text-left ${kind === "chat" ? "border-primary bg-secondary" : "border-border bg-card"}`}
            >
              <b className="block font-display text-lg">💬 Conversar</b>
              <span className="text-sm text-muted-foreground">
                Conversa sem fim, sempre em inglês. Se não tiveres assunto, ele puxa assunto.
              </span>
            </button>
          </div>

          <Choice
            label="Qualidade"
            options={[
              { value: "premium", title: "⭐ Premium", note: "Voz natural em tempo real. Ri, festeja e muda de tom." },
              { value: "economy", title: "🪶 Económico", note: "Muito barato. Demora um pouco mais e a voz é mais simples." },
            ]}
            value={mode}
            onChange={(v) => setMode(v as Mode)}
          />

          <Choice
            label="Voz do professor"
            options={[
              { value: "female", title: "👩 Mulher", note: "Calma e calorosa (por defeito)." },
              { value: "male", title: "👨 Homem", note: "Amigável e paciente." },
            ]}
            value={voice}
            onChange={(v) => setVoice(v as Voice)}
          />

          <Choice
            label="Como queres responder"
            options={[
              { value: "voice", title: "🎙 Voz", note: "Falas ao microfone." },
              { value: "text", title: "⌨ Texto", note: "Escreves as tuas respostas." },
            ]}
            value={inputMode}
            onChange={(v) => setInputMode(v as InputMode)}
          />

          {error && <TeacherError message={error} support={support} />}

          <button
            type="button"
            onClick={begin}
            disabled={busy}
            className="rounded-full bg-primary px-6 py-4 font-display text-lg font-bold text-primary-foreground disabled:opacity-50"
          >
            {busy ? "A abrir…" : "Começar"}
          </button>
          <p className="text-center text-xs text-muted-foreground">
            Texto: {lilas.prices.textPrice} Lilas/mensagem · Económico: {lilas.prices.economyPerMinute}/min · Premium: {lilas.prices.premiumPerMinute}/min.
          </p>
        </div>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <button type="button" onClick={leave} className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
              <ChevronLeft className="h-5 w-5" /> Sair
            </button>
            <Link to="/lilas" className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold">🪙 Lilas: {lilas.balance}</Link>
          </div>

          <Face mood={mood} />

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-3xl border border-border bg-card p-3">
            {turns.map((turn, i) => (
              <p
                key={`${i}-${turn.text.slice(0, 8)}`}
                className={
                  turn.role === "user"
                    ? "ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-primary px-4 py-2 text-primary-foreground"
                    : "w-fit max-w-[85%] rounded-3xl rounded-bl-lg bg-secondary px-4 py-2 text-secondary-foreground"
                }
              >
                {turn.text}
              </p>
            ))}
            {busy && <p className="text-sm text-muted-foreground">O Teacher Nano está a pensar…</p>}
            <div ref={endRef} />
          </div>

          {error && <TeacherError message={error} support={support} />}
          {live.error && <TeacherError message={AI_UPDATE_MESSAGE} support={support} />}

          {mode === "premium" ? (
            <div className="flex items-center justify-center gap-3 pb-2">
              {live.status === "connected" || live.status === "connecting" ? (
                <button
                  type="button"
                  onClick={leave}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive text-destructive-foreground"
                >
                  <PhoneOff className="h-7 w-7" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => live.start()}
                  className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground"
                >
                  <Mic className="h-7 w-7" />
                </button>
              )}
            </div>
          ) : inputMode === "voice" ? (
            <div className="flex items-center justify-center gap-3 pb-2">
              <button
                type="button"
                onClick={() => (recording ? stopMic() : startMic())}
                disabled={busy}
                className={`flex h-16 w-16 items-center justify-center rounded-full disabled:opacity-50 ${recording ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}
              >
                {recording ? <Square className="h-7 w-7" /> : <Mic className="h-7 w-7" />}
              </button>
              <button
                type="button"
                onClick={() => setInputMode("text")}
                className="rounded-full border border-border bg-card px-4 py-3 text-sm font-semibold"
              >
                Escrever
              </button>
            </div>
          ) : (
            <form
              className="flex items-center gap-2 pb-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) void send(draft.trim());
              }}
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Escreve em inglês…"
                className="min-w-0 flex-1 rounded-full border border-border bg-card px-4 py-3"
              />
              <button type="submit" disabled={busy || !draft.trim()} className="rounded-full bg-primary p-3 text-primary-foreground disabled:opacity-50">
                <Send className="h-5 w-5" />
              </button>
            </form>
          )}
          <p className="text-center text-xs text-muted-foreground">
            {mode === "premium"
              ? live.status === "connected"
                ? "Estás ligado ao vivo. Fala à vontade."
                : "A abrir a chamada…"
              : recording
                ? "A ouvir… fala à vontade e toca no quadrado."
                : "O professor responde sempre em inglês."}
          </p>
        </div>
      )}
    </Shell>
  );
}

function TeacherError({ message, support }: { message: string; support?: string | undefined }) {
  return <div role="alert" className="grid gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
    <p>{message}</p>
    <div className="flex flex-wrap gap-2">
      <Button asChild size="sm"><Link to="/lilas"><WalletCards />Comprar Lilas</Link></Button>
      {support && <Button asChild size="sm" variant="outline"><a href={support} target="_blank" rel="noopener noreferrer"><MessageCircle />Falar com o suporte</a></Button>}
    </div>
  </div>;
}

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Array<{ value: string; title: string; note: string }>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-muted-foreground">{label}</p>
      <div className="grid grid-cols-2 gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`rounded-2xl border p-3 text-left ${value === option.value ? "border-primary bg-secondary" : "border-border bg-card"}`}
          >
            <b className="block text-sm">{option.title}</b>
            <span className="text-xs text-muted-foreground">{option.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Face({ mood }: { mood: Mood }) {
  const mouth =
    mood === "happy"
      ? "M 34 66 Q 50 82 66 66"
      : mood === "talk"
        ? "M 40 68 Q 50 76 60 68"
        : mood === "think"
          ? "M 40 70 L 60 70"
          : "M 38 68 Q 50 74 62 68";
  const eyes =
    mood === "happy"
      ? "M 34 44 Q 40 38 46 44 M 54 44 Q 60 38 66 44"
      : mood === "listen"
        ? "M 40 42 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0 M 56 42 a 4 4 0 1 0 8 0 a 4 4 0 1 0 -8 0"
        : "M 38 42 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0 M 52 42 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0";
  return (
    <div className="flex items-center justify-center gap-3 rounded-3xl border border-border bg-card p-3">
      <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden>
        <circle cx="50" cy="50" r="46" fill="currentColor" className="text-secondary" />
        <path d={eyes} stroke="currentColor" className="text-primary" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d={mouth} stroke="currentColor" className="text-primary" strokeWidth="4" fill="none" strokeLinecap="round" />
      </svg>
      <span className="flex items-center gap-1 text-sm font-semibold text-muted-foreground">
        <Sparkles className="h-4 w-4" />
        {mood === "listen" ? "A ouvir-te" : mood === "think" ? "A pensar" : mood === "talk" ? "A falar" : mood === "happy" ? "Muito bem!" : "Teacher Nano"}
      </span>
    </div>
  );
}
