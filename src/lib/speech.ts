import { paceFactor } from "./speech-pace";
import { type Locale } from "./content";
import { acquireMicrophone } from "./microphone";
import { recordedClip, recordedSequence, legacySpeechTest, type RecordedClip } from "./audio-catalog";
import { nativeSpeedEnglish, voiceScope } from "./voice-audio";
/** Class 1 is recorded-only: never substitute the learner's browser voice for Sulafat. Other classes keep the safety fallback. */
const synthAllowed = () => voiceScope() !== "greetings" && (import.meta.env.MODE !== "test" || legacySpeechTest());
import { pauseRecordedPlayback, playRecordedClip, resumeRecordedPlayback } from "./recorded-player";


export function normalize(s: string, opts: { ignoreArticles?: boolean } = {}) {
  const normalized = s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  // Preserve standalone articles and normalisation used outside answer matching.
  return opts.ignoreArticles ? normalized.replace(/^(?:a|an|the|o|os|as|um|uma|uns|umas)\s+/, "") : normalized;
}

function lev(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min((previous[j] ?? 0) + 1, (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    previous = current;
  }
  return previous[b.length] ?? a.length;
}

/** Bounded, directional Web Speech transcriptions, not pronunciation teaching guides. */
const RECOGNITION_VARIANTS: Record<string, string[]> = {
  bed: ["bad", "bédi", "bedi", "bet", "bread"], key: ["ki", "kee", "qui", "kay", "kei", "quii", "kiy", "keys", "chi"],
  cama: ["calma", "chama"], chave: ["xave", "chavi", "xavi"],
  "cell phone": ["cellphone", "cel phone", "sel foun", "sell phone"],
  phone: ["fone", "foun", "fon", "foam", "fown", "telephone", "mobile", "mobile phone"],
  water: ["woter", "uóter", "uóder", "wader", "wata", "wota", "watah", "wotah", "waw ta", "wo ta", "what a", "water please", "waiter", "warter", "uóta", "uata"],
  house: ["haus", "hause", "raus", "rause", "how's", "hows", "my house", "a house", "home"],
  door: ["dor", "doh", "dore", "dour", "doar", "daw", "do", "the door", "dog"], boring: ["borin", "bóring", "boreen", "bawring", "boarding", "bore ring", "so boring", "it's boring"],
  chato: ["xato", "shato", "chatu", "é chato", "que chato"],
  agua: ["água", "agua", "águah", "agwa", "awa", "aqua"],
  telemovel: ["tele móvel", "telemovel"], celular: ["celula", "selular"],
  cup: ["cupi", "copi", "cap", "kup"], hi: ["rai", "hai", "rái", "high"], yes: ["iés", "ies", "yeah"],
  no: ["nou", "know"], bus: ["bas", "bâs", "buss"], tea: ["ti", "tee", "t", "tii"], milk: ["miuk", "milki"],
  rice: ["raice", "rais"], bag: ["bégui", "beg"], book: ["buk", "buqui"], car: ["car", "kar", "cár"],
  dog: ["dogui", "dóg"], cat: ["két", "kat", "quet"], sit: ["siti"], help: ["rélpi", "help me"],
  hot: ["hóti", "hóte"], bye: ["bai", "by", "buy"], name: ["neime", "neim"], home: ["roume", "houm"],
};

/** Portuguese-speaker phonetic key: c/k/q, ç/ss/s, ph/f, doubled letters and weak final vowels. */
export function phoneticKey(text: string): string {
  // "ç" sounds like "s": convert before normalize() strips the cedilla to "c".
  return normalize(text.replace(/[çÇ]/g, "s"), { ignoreArticles: true }).split(" ").map((w) => {
    let k = w.replace(/ph/g, "f").replace(/qu(?=[ei])/g, "k").replace(/q/g, "k")
      .replace(/c(?=[ei])/g, "s").replace(/ck/g, "k").replace(/c/g, "k").replace(/z(?=$)/g, "s")
      .replace(/([a-z])\1+/g, "$1");
    // Epenthetic final vowel: "bedi" -> "bed", "cupi" -> "cup" (needs a consonant before it).
    if (k.length >= 3) k = k.replace(/([bcdfgkptv])[iue]$/, "$1");
    return k;
  }).join(" ");
}

/** British/American-neutral key: non-rhotic "r", flapped t/d, final -er/-a schwa all collapse. */
export function accentKey(text: string): string {
  return phoneticKey(text).split(" ").map((w) => w.length < 3 ? w : w
    .replace(/(?<=[aeiou])t(?=[aeiouy])/g, "d").replace(/(er|ar|or|ah|a)$/, "a")
    .replace(/r(?![aeiouy])/g, "").replace(/aw|au|o/g, "o")).join(" ");
}
const sameSound = (h: string, a: string) => phoneticKey(h) === phoneticKey(a) || accentKey(h) === accentKey(a);

export function recognitionAlternatives(text: string): string[] {
  return RECOGNITION_VARIANTS[normalize(text, { ignoreArticles: true })] ?? [];
}

function exactAnswer(heard: string, accepted: string): boolean {
  const variants = [accepted, ...recognitionAlternatives(accepted)]
    .map((value) => normalize(value, { ignoreArticles: true })).filter(Boolean);
  return variants.some((value) => heard === value || ` ${heard} `.includes(` ${value} `));
}

/** True when any heard alternative matches any accepted answer (tolerant to small slips). */
export function isMatch(heard: string[], accepted: string[], opts: { teaching?: boolean } = {}) {
  const threshold = opts.teaching ? 0.55 : 0.7;
  return heard.some((h) => {
    const nh = normalize(h, { ignoreArticles: true });
    if (!nh) return false;
    return accepted.some((a) => {
      const na = normalize(a, { ignoreArticles: true });
      if (!na) return false;
      if (exactAnswer(nh, na) || sameSound(h, a)) return true;
      return closeness(h, a) >= threshold;
    });
  });
}

export type MatchKind = "exact" | "close" | "wrong";
const similarity = (a: string, b: string) => 1 - lev(a, b) / Math.max(a.length, b.length, 1);
/** Best of spelling and Portuguese-speaker phonetic similarity, so near-misses by accent still count. */
function closeness(h: string, a: string) {
  const nh = normalize(h, { ignoreArticles: true }), na = normalize(a, { ignoreArticles: true });
  return Math.max(similarity(nh, na), similarity(phoneticKey(h), phoneticKey(a)), similarity(accentKey(h), accentKey(a)));
}

/** exact = accepted; close = nearly identical (ask learner to confirm); wrong = unrelated. */
export function matchKind(heard: string[], accepted: string[]): MatchKind {
  let best = 0;
  for (const h of heard) {
    const nh = normalize(h, { ignoreArticles: true });
    if (!nh) continue;
    for (const a of accepted) {
      const na = normalize(a, { ignoreArticles: true });
      if (!na) continue;
      if (exactAnswer(nh, na) || sameSound(h, a)) return "exact";
      best = Math.max(best, closeness(h, a));
    }
  }
  // Learners are rewarded for a recognisable attempt: "close" counts as correct in every practice path.
  if (best >= 0.8) return "exact";
  return best >= 0.5 ? "close" : "wrong";
}

let speechRun = 0;
let stopRecorded: (() => void) | undefined;
const waitingVoices = new Set<() => void>();
let speechActive = false;
const speechSubscribers = new Set<() => void>();
export const isSpeechActive = () => speechActive;
export const subscribeSpeech = (listener: () => void) => { speechSubscribers.add(listener); return () => { speechSubscribers.delete(listener); }; };
let speechEndedAt = -Infinity;
/** When app audio last stopped, so phones can finish switching from playback to recording. */
export const lastSpeechEnd = () => (speechActive ? Date.now() : speechEndedAt);
function setSpeechActive(active: boolean) {
  if (speechActive && !active) speechEndedAt = Date.now();
  speechActive = active;
  speechSubscribers.forEach((listener) => listener());
}

function newSpeechRun() {
  speechRun++;
  stopRecorded?.();
  stopRecorded = undefined;
  setSpeechActive(false);
  waitingVoices.forEach((stop) => stop());
  waitingVoices.clear();
  return speechRun;
}

/** Soft, natural voices first; robotic engines (eSpeak, compact packs) last. */
function voiceScore(voice: SpeechSynthesisVoice) {
  const name = (voice.name ?? "").toLowerCase();
  let score = 0;
  if (/natural|neural|online|premium|enhanced|wavenet/.test(name)) score += 50;
  if (/google/.test(name)) score += 30;
  if (/francisca|thalita|luciana|maria|vit[oó]ria|camila|joana|raquel|fernanda|samantha|ava|jenny|aria/.test(name)) score += 20;
  if (voice.localService === false) score += 5;
  if (/espeak|compact|robot|novelty|whisper|zarvox|bad news|bells/.test(name)) score -= 100;
  return score;
}

/** Once a Portuguese voice is picked, keep it so late-loading voices never swap it mid-lesson. */
let lockedPtVoice: string | undefined;
function americanVoice(synth: SpeechSynthesis, lang: string) {
  const voices = synth.getVoices();
  const tag = (voice: SpeechSynthesisVoice) => voice.lang.replace(/_/g, "-").toLowerCase();
  const requested = lang.toLowerCase();
  const best = (list: SpeechSynthesisVoice[]) => list.sort((a, b) => voiceScore(b) - voiceScore(a))[0];
  // Portuguese always uses a Brazilian voice: it sounds softer and every engine ships one.
  if (requested.startsWith("pt")) {
    const locked = voices.find((voice) => `${voice.name}|${tag(voice)}` === lockedPtVoice && tag(voice).startsWith("pt"));
    if (locked) return locked;
    const chosen = best(voices.filter((voice) => tag(voice) === "pt-br")) ?? best(voices.filter((voice) => tag(voice).startsWith("pt")));
    if (chosen?.name) lockedPtVoice = `${chosen.name}|${tag(chosen)}`;
    return chosen;
  }
  return best(voices.filter((voice) => tag(voice) === requested)) ??
    best(voices.filter((voice) => tag(voice).split("-")[0] === requested.split("-")[0]));
}

/** Very short Portuguese words ("Oi") are misread by engines as letters or English; a sentence ending fixes the prosody. */
const PT_SAY: Record<string, string> = { oi: "Ôi", "olá": "Olá", sim: "Sim"};
const ptText = (text: string) => {
  const t = text.trim();
  const say = PT_SAY[t.toLowerCase().replace(/[!.?]+$/, "")];
  if (say) return `${say}.`;
  return /^[\p{L}]{1,4}$/u.test(t) ? `${t}.` : text;
};

function utterance(text: string, synth: SpeechSynthesis, rate: number, lang = "en-US") {
  const portuguese = lang.toLowerCase().startsWith("pt");
  const u = new SpeechSynthesisUtterance(portuguese ? ptText(text) : text);
  // Calm, slightly lower pitch for Portuguese guidance instead of a sharp synthetic tone.
  if (portuguese) u.pitch = 0.95;
  // Android can synthesise pt-BR without listing voices, but often cannot synthesise pt-PT.
  u.lang = lang.toLowerCase().startsWith("pt") ? "pt-BR" : lang;
  u.rate = rate * paceFactor();
  const voice = americanVoice(synth, lang);
  if (voice) { u.voice = voice; u.lang = voice.lang.replace(/_/g, "-"); }
  return u;
}

/** Portuguese must never fall through to the device's default English voice. */
/** Chrome garbage-collects unreferenced utterances and then never fires onend: keep them alive. */
const liveUtterances = new Set<SpeechSynthesisUtterance>();
function queueSpeech(synth: SpeechSynthesis, audio: SpeechSynthesisUtterance, run: number, failed?: () => void) {
  liveUtterances.add(audio);
  if (liveUtterances.size > 20) liveUtterances.delete(liveUtterances.values().next().value as SpeechSynthesisUtterance);
  const start = audio.onstart;
  const end = audio.onend;
  const error = audio.onerror;
  audio.onstart = (event) => { if (run === speechRun) { setSpeechActive(true); start?.call(audio, event); } };
  audio.onend = (event) => { if (run === speechRun) { setSpeechActive(false); end?.call(audio, event); } };
  audio.onerror = (event) => { if (run === speechRun) { setSpeechActive(false); error?.call(audio, event); failed?.(); } };
  const portuguese = audio.lang.toLowerCase().startsWith("pt");
  const play = () => {
    if (run !== speechRun) return false;
    // utterance() already resolved the voice; preserve explicit pt-BR recovery tags.
    if (portuguese) window.dispatchEvent(new CustomEvent("nanolingo:portuguese-voice", { detail: true }));
    try { synth.resume(); } catch { /* ignore */ }
    synth.speak(audio);
    return true;
  };
  if (play()) return;
  let timer: ReturnType<typeof setTimeout>;
  const cleanup = () => {
    clearTimeout(timer);
    synth.removeEventListener("voiceschanged", ready);
    waitingVoices.delete(cleanup);
  };
  const ready = () => { if (run !== speechRun || play()) cleanup(); };
  // Voices can arrive after hydration, especially on Android. Preserve other listeners.
  synth.addEventListener("voiceschanged", ready);
  waitingVoices.add(cleanup);
  timer = setTimeout(() => {
    cleanup();
    if (run !== speechRun || play()) return;
    // Many Android browsers never list their voices (getVoices() stays empty) yet speak fine
    // when the utterance carries a Portuguese language tag: let the engine choose its voice.
    if (portuguese && synth.getVoices().length === 0) { synth.speak(audio); return; }
    // Keep the visible guidance; do not substitute an English voice or skip into an example.
    window.dispatchEvent(new CustomEvent("nanolingo:portuguese-voice", { detail: false }));
    failed?.();
  }, synth.getVoices().length === 0 ? 1500 : 5000);
  ready();
}

/** Chrome on Android silently drops an utterance spoken soon after cancel(). */
export const CANCEL_GAP_MS = 250;
/** An utterance that has not started by now was dropped by the engine. */
export const SPEECH_STALL_MS = 2000;
let lastCancel = -Infinity;
function hardCancel(synth: SpeechSynthesis) { synth.cancel(); lastCancel = Date.now(); }
function afterCancel(synth: SpeechSynthesis, run: number, start: () => void) {
  const busy = synth.speaking || synth.pending;
  if (busy) hardCancel(synth);
  try { synth.resume(); } catch { /* ignore */ }
  // Any cancel() moments ago (here, or by a screen that just closed) would make Android drop this speech.
  const wait = CANCEL_GAP_MS - (Date.now() - lastCancel);
  if (wait <= 0) { start(); return; }
  setTimeout(() => { if (run === speechRun) start(); }, wait);
}

export function speak(text: string, opts: { slow?: boolean; lang?: string; voiceRole?: "conversation" } = {}) {
  if (typeof window === "undefined") return;
  // Use the human recording in either language whenever this exact phrase exists.
  const part = { text, lang: opts.lang ?? "en-US", ...(opts.voiceRole ? {voiceRole: opts.voiceRole} : {}) };
  const recorded = typeof Audio === "undefined" ? undefined : recordedClip([part]);
  if (recorded) {
    const run = newSpeechRun();
    const stop = playRecordedClip(recorded, {
      rate: opts.slow ? (voiceScope() === "greetings" && part.lang.startsWith("en") ? 1 / paceFactor() : 0.85) : nativeSpeedEnglish([part]) ? 1 / paceFactor() : 1,
      onStart: () => { if (run === speechRun) setSpeechActive(true); },
      onEnd: () => { if (run === speechRun) { stopRecorded = undefined; setSpeechActive(false); } },
      onError: () => { if (run === speechRun) { stopRecorded = undefined; setSpeechActive(false); speakNative(text, opts); } },
    });
    stopRecorded = stop;
    return;
  }
  speakNative(text, opts);
}

function speakNative(text: string, opts: { slow?: boolean; lang?: string } = {}) {
  if (!synthAllowed()) { newSpeechRun(); return; }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  const run = newSpeechRun();
  afterCancel(synth, run, () => queueSpeech(synth, utterance(text, synth, opts.slow ? 0.8 : 0.95, opts.lang), run));
}

export type SpokenPart = { text: string; lang: string; pauseAfter?: number; slow?: boolean; /** Natural conversational speed, without the slower teaching rate. */ natural?: boolean; /** Recorded at real American conversational speed (exercise/quiz). */ brisk?: boolean; pace?: "syllables" | "stretched"; speaker?: "teacher" | "student"; translation?: string; voiceRole?: "conversation" };

/** Very slow reading broken into syllables: "hello" → "hel... lo", "Nice to meet you" → "Nice... to... meet... you". */
export function syllabify(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length > 1) return words.join("... ");
  const w = words[0] ?? "";
  const core = w.replace(/[^a-z']/gi, "");
  let parts: string[] | null = core.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]*$|[^aeiouy](?=[^aeiouy]))?/gi);
  // A final silent "e" ("name", "time", "lives") is not its own syllable; "-le" ("table") and "-ted/-ded" are.
  if (parts && parts.length > 1) {
    const last = parts.at(-1)!;
    if (/^[^aeiouy]+(e|es|ed)$/i.test(last) && !/^[^aeiouy]*le$/i.test(last) && !/^[td]ed$/i.test(last)) parts = [...parts.slice(0, -2), parts.at(-2)! + last];
  }
  // Consonant + "le" stays together: "ta-ble", "lit-tle".
  if (parts && parts.length > 1 && /^le$/i.test(parts.at(-1)!) && /[^aeiouy]$/i.test(parts.at(-2)!)) {
    const prev = parts.at(-2)!;
    parts = [...parts.slice(0, -2), prev.slice(0, -1), prev.slice(-1) + "le"];
  }
  if (core !== w) return w;
  return parts && parts.length > 1 && parts.join("") === w ? parts.join("... ") : w;
}

/** Three speeds of one English phrase: syllables, stretched, natural. */
export const threeSpeeds = (text: string, lang = "en-US"): SpokenPart[] => [
  { text, lang, pace: "syllables" }, { text, lang, pace: "stretched" }, { text, lang },
];

export function speakThreeSpeeds(text: string, callbacks: { onEnd?: () => void; onError?: () => void } = {}) {
  return speakSequence(threeSpeeds(text), callbacks);
}
export const speechRevision = () => speechRun;
export type SpeechProgress = { elapsed: number; duration: number };
export type SpeechSequenceCallbacks = {
  onProgress?: (progress: SpeechProgress) => void;
  onEnd?: () => void;
  onError?: () => void;
};

/** Classroom transport controls: pause/resume the active recording or native fallback, never change its voice. */
export function pauseSpeech() {
  pauseRecordedPlayback();
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (synth?.speaking) synth.pause();
  setSpeechActive(false);
}
export function resumeSpeech() {
  resumeRecordedPlayback();
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (synth?.paused) synth.resume();
  setSpeechActive(true);
}

export function cancelSpeech() {
  newSpeechRun();
  // cancel() on an idle engine makes Android drop the next utterance: only stop real audio.
  const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
  if (synth && (synth.speaking || synth.pending || typeof synth.speaking !== "boolean")) hardCancel(synth);
}

/** Prefer a real recording for the whole bilingual turn; native speech remains the fallback for personalised text. */
export function speakSequence(parts: SpokenPart[], callbacks: SpeechSequenceCallbacks = {}): () => void {
  if (parts.some((part) => part.pace)) {
    // Paced parts use the device voice (slowed or split text); the rest keep their recordings, played in order.
    const groups: SpokenPart[][] = [];
    for (const part of parts) {
      const last = groups.at(-1);
      if (part.pace || !last || last[0]?.pace) groups.push([part]); else last.push(part);
    }
    let stopped = false; let stop = () => {};
    const runGroup = (i: number) => {
      if (stopped) return;
      const group = groups[i];
      if (!group) { callbacks.onEnd?.(); return; }
      const first = group[0];
      if (!first) { callbacks.onError?.(); return; }
      const handlers = { onEnd: () => runGroup(i + 1), onError: () => { if (!stopped) callbacks.onError?.(); } };
      stop = first.pace
        ? legacySpeechTest() || (synthAllowed() && !recordedSequence([first]))
          ? speakSequenceNative([{ text: first.pace === "syllables" ? syllabify(first.text) : first.text, lang: first.lang, slow: true }], handlers, first.pace === "syllables" ? 0.8 : 0.85)
          : speakRecordedPace(first, handlers)
        : speakSequence(group, handlers);
    };
    runGroup(0);
    return () => { stopped = true; stop(); };
  }
  const recorded = typeof window === "undefined" || typeof Audio === "undefined" ? undefined : recordedSequence(parts);
  if (recorded?.length) {
    const run = newSpeechRun();
    let stopped = false;
    let stopCurrent = () => {};
    let fallbackStop: (() => void) | undefined;
    const durations = recorded.map((clip) => Math.max(0.1, clip.end - clip.start));
    const duration = durations.reduce((total, value) => total + value, 0);
    const playAt = (index: number) => {
      const clip = recorded[index];
      if (!clip || stopped || run !== speechRun) {
        if (!stopped && run === speechRun) { stopRecorded = undefined; setSpeechActive(false); callbacks.onEnd?.(); }
        return;
      }
      const before = durations.slice(0, index).reduce((total, value) => total + value, 0);
      const part = recorded.length === parts.length ? parts[index] : undefined;
      stopCurrent = playRecordedClip(clip, {
        // Class 1 English is recorded at native American speed; never slow it with the calm pace.
        ...(part && (voiceScope() === "greetings" || !part.slow) && nativeSpeedEnglish([part]) ? { rate: 1 / paceFactor() } : {}),
        onStart: () => { if (run === speechRun && !stopped) setSpeechActive(true); },
        onProgress: (elapsed) => { if (run === speechRun && !stopped) callbacks.onProgress?.({ elapsed: before + elapsed, duration }); },
        onEnd: () => {
          if (run !== speechRun || stopped) return;
          // A teacher breathes between phrases and stops before and after a word in the other language.
          const gap = index + 1 < recorded.length && recorded.length === parts.length ? partGap(parts[index], parts[index + 1]) : 0;
          if (gap) setTimeout(() => { if (run === speechRun && !stopped) playAt(index + 1); }, gap); else playAt(index + 1);
        },
        onError: () => {
          if (run !== speechRun || stopped) return;
          stopped = true; stopRecorded = undefined; setSpeechActive(false);
          // A failed recording falls back to the device voice from the failed clip on: a silent, frozen class is worse.
          fallbackStop = speakSequenceNative(parts.slice(index), callbacks);
        },
      });
      stopRecorded = stopCurrent;
    };
    playAt(0);
    return () => { stopped = true; stopCurrent(); fallbackStop?.(); if (run === speechRun) cancelSpeech(); };
  }
  // New explanations must not discard already-generated vocabulary/quiz recordings.
  if (!recorded && voiceScope() !== "greetings" && !legacySpeechTest() && parts.length > 1 && parts.some(part => recordedSequence([part])?.length)) {
    let stopped = false; let stopCurrent = () => {}; let gapTimer: ReturnType<typeof setTimeout> | undefined;
    const durations = parts.map(part => {
      const clips = recordedSequence([part]);
      return clips?.length ? clips.reduce((sum, clip) => sum + Math.max(0.1, clip.end - clip.start), 0) : Math.max(0.9, part.text.length * 0.072);
    });
    const duration = durations.reduce((sum, value) => sum + value, 0);
    const playPart = (index: number) => {
      if (stopped) return;
      const part = parts[index];
      if (!part) { callbacks.onEnd?.(); return; }
      const before = durations.slice(0, index).reduce((sum, value) => sum + value, 0);
      stopCurrent = speakSequence([part], {
        onProgress: progress => { if (!stopped) callbacks.onProgress?.({ elapsed: before + Math.min(durations[index] ?? 0, progress.elapsed), duration }); },
        onError: () => { if (!stopped) callbacks.onError?.(); },
        onEnd: () => { if (!stopped) gapTimer = setTimeout(() => playPart(index + 1), partGap(part, parts[index + 1])); },
      });
    };
    playPart(0);
    return () => { stopped = true; clearTimeout(gapTimer); stopCurrent(); };
  }
  return speakSequenceNative(parts, callbacks);
}

/** Calm explaining pace instead of a cheerful reading pace. */
export const TEACHING_RATE = 0.86;
/** Pause before/after switching language, between sentences and at commas. */
export const LANG_SWITCH_PAUSE_MS = 1600;
export const SENTENCE_PAUSE_MS = 700;
export const COMMA_PAUSE_MS = 350;
const isTest = () => import.meta.env.MODE === "test";
function partGap(a?: SpokenPart, b?: SpokenPart, force = false) {
  if (!a || !b || (isTest() && !force)) return 0;
  return a.lang.slice(0, 2) !== b.lang.slice(0, 2) ? LANG_SWITCH_PAUSE_MS : SENTENCE_PAUSE_MS;
}
/** Split each part into phrases so the voice explains with breaths, not one rushed line. */
export function phrasePauses(parts: SpokenPart[], force = false): (SpokenPart & { pauseAfter?: number })[] {
  if (isTest() && !force) return parts;
  const out: (SpokenPart & { pauseAfter?: number })[] = [];
  parts.forEach((part, i) => {
    const pieces = part.text.match(/[^.!?…:;,]+[.!?…:;,]*\s*/g)?.map(t => t.trim()).filter(Boolean) ?? [part.text];
    pieces.forEach((text, j) => {
      const last = j === pieces.length - 1;
      const pauseAfter = !last ? (/,$/.test(text) ? COMMA_PAUSE_MS : SENTENCE_PAUSE_MS) : partGap(part, parts[i + 1], force);
      out.push({ ...part, text, pauseAfter });
    });
  });
  return out;
}

/** Native fallback: keep Portuguese instructions and English examples in order, without overlapping voices. */
function speakSequenceNative(parts: SpokenPart[], callbacks: SpeechSequenceCallbacks = {}, slowRate = 0.8): () => void {
  if (!synthAllowed()) {
    newSpeechRun();
    let stopped = false;
    queueMicrotask(() => { if (!stopped) callbacks.onError?.(); });
    return () => { stopped = true; };
  }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { callbacks.onError?.(); return () => {}; }
  // Consecutive phrases in one language form one utterance in the fallback, avoiding language-switch stalls.
  parts = parts.reduce<SpokenPart[]>((merged, part) => {
    const previous = merged.at(-1);
    if (previous && previous.lang === part.lang && previous.slow === part.slow) previous.text += ` ${part.text}`;
    else merged.push({ ...part });
    return merged;
  }, []);
  parts = phrasePauses(parts);
  const synth = window.speechSynthesis;
  const run = newSpeechRun();
  const durations = parts.map((part) => Math.max(0.9, part.text.length * 0.072));
  const duration = durations.reduce((total, value) => total + value, 0);
  let elapsedBefore = 0;
  let partElapsed = 0;
  let lastProgressAt = 0;
  let progressTimer: ReturnType<typeof setInterval> | undefined;
  const clearProgress = () => clearInterval(progressTimer);
  const startProgress = () => {
    clearProgress();
    partElapsed = 0;
    lastProgressAt = performance.now();
    progressTimer = setInterval(() => {
      const now = performance.now();
      if (!synth.paused) partElapsed += (now - lastProgressAt) / 1000;
      lastProgressAt = now;
      callbacks.onProgress?.({ elapsed: Math.min(duration, elapsedBefore + partElapsed), duration });
    }, 50);
  };
  let watchdog: ReturnType<typeof setTimeout> | undefined;
  let finished = false;
  const fail = () => {
    clearTimeout(watchdog); clearProgress();
    if (run !== speechRun || finished) return;
    finished = true;
    // Never skip a silent explanation and report success: only real onend unlocks the mic.
    cancelSpeech(); callbacks.onError?.();
  };
  const next = (index: number, attempt = 0) => {
    if (run !== speechRun || finished) return;
    const part = parts[index];
    if (!part) { finished = true; clearTimeout(watchdog); clearProgress(); callbacks.onEnd?.(); return; }
    const fallback = attempt > 0 && part.lang.toLowerCase().startsWith("pt");
    const audio = utterance(part.text, synth, part.natural ? 1 : part.slow ? slowRate : TEACHING_RATE, fallback ? "pt-BR" : part.lang);
    if (fallback && !synth.getVoices().some((voice) => voice.lang.replace(/_/g, "-").toLowerCase() === "pt-br")) {
      audio.voice = null; audio.lang = "pt-BR";
    }
    let started = false;
    let settled = false;
    const recover = () => {
      if (run !== speechRun || settled || finished) return;
      settled = true;
      clearTimeout(watchdog); clearProgress();
      if (attempt > 0) { fail(); return; }
      // Retry this same sentence (pt-BR for Portuguese), not the next one.
      hardCancel(synth);
      try { synth.resume(); } catch { /* recovery remains bounded */ }
      setTimeout(() => next(index, attempt + 1), CANCEL_GAP_MS);
    };
    clearTimeout(watchdog);
    watchdog = setTimeout(() => { if (!started) recover(); }, SPEECH_STALL_MS);
    audio.onstart = () => {
      if (settled) return;
      started = true; clearTimeout(watchdog); startProgress();
      watchdog = setTimeout(recover, Math.max(8000, part.text.length * 150));
    };
    audio.onend = () => {
      if (settled) return;
      settled = true; clearTimeout(watchdog); clearProgress();
      elapsedBefore += durations[index] ?? 0;
      // Leave the native onend callback before switching voices; no audible pause or cancel().
      if (index + 1 === parts.length) next(index + 1);
      else setTimeout(() => next(index + 1), part.pauseAfter ?? 0);
    };
    try { queueSpeech(synth, audio, run, recover); } catch { recover(); }
  };
  afterCancel(synth, run, () => next(0));
  return () => { clearTimeout(watchdog); clearProgress(); if (run === speechRun) cancelSpeech(); };
}

export type PlaybackMode = "normal" | "paused" | "ultraSlow";

/** Ultra-slow ("câmera lenta") settings: very slow rate and a clear silence between words. */
export const ULTRA_SLOW_RATE = 0.75;
export const ULTRA_SLOW_PAUSE_MS = 350;

/** Preserve the actual English sounds: slow the recording with pitch preserved, never synthesise spelling fragments. */
function speakRecordedPace(part: SpokenPart, callbacks: { onEnd?: () => void; onError?: () => void }): () => void {
  const words = part.text.trim().split(/\s+/).filter(Boolean);
  const segmented = part.pace === "syllables" && words.length > 1;
  const clips = segmented ? recordedSequence(words.map((text) => ({ text, lang: part.lang }))) : recordedSequence([part]);
  if (!clips?.length) { queueMicrotask(() => callbacks.onError?.()); return () => {}; }
  const run = newSpeechRun();
  let stopped = false; let stop = () => {};
  let pause: ReturnType<typeof setTimeout> | undefined;
  const play = (index: number) => {
    if (stopped || run !== speechRun) return;
    const clip = clips[index];
    if (!clip) { stopRecorded = undefined; setSpeechActive(false); callbacks.onEnd?.(); return; }
    stop = playRecordedClip(clip, {
      rate: part.pace === "syllables" ? 0.85 : 0.92,
      onStart: () => { if (!stopped && run === speechRun) setSpeechActive(true); },
      onEnd: () => { if (segmented && index + 1 < clips.length) pause = setTimeout(() => play(index + 1), 220); else play(index + 1); },
      onError: () => { if (!stopped && run === speechRun) { setSpeechActive(false); callbacks.onError?.(); } },
    });
    stopRecorded = () => { stopped = true; clearTimeout(pause); stop(); };
  };
  play(0);
  return () => { stopped = true; clearTimeout(pause); stop(); if (run === speechRun) cancelSpeech(); };
}

/** Speak immediately from the click handler and report the active word for visual karaoke. */
export function speakGuided(text: string, opts: {
  mode: PlaybackMode;
  onWord: (index: number | null) => void;
  onEnd: () => void;
}): () => void {
  if (typeof window !== "undefined" && typeof Audio !== "undefined") {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const full = opts.mode === "normal" ? recordedClip([{ text, lang: "en-US" }]) : undefined;
    const tokens = opts.mode === "normal" ? undefined : words.map((word) => recordedClip([{ text: word, lang: "en-US" }]));
    if (full || (tokens?.length && tokens.every((clip): clip is RecordedClip => !!clip))) {
      const run = newSpeechRun();
      const timers = new Set<ReturnType<typeof setTimeout>>();
      let current = () => {};
      let fallbackStop: (() => void) | undefined;
      let stopped = false;
      const later = (fn: () => void, delay: number) => {
        const timer = setTimeout(() => { timers.delete(timer); if (!stopped && run === speechRun) fn(); }, delay);
        timers.add(timer);
      };
      const finish = () => {
        if (stopped || run !== speechRun) return;
        stopped = true; timers.forEach(clearTimeout); timers.clear(); stopRecorded = undefined;
        setSpeechActive(false); opts.onWord(null); opts.onEnd();
      };
      const fallback = () => {
        if (stopped || run !== speechRun) return;
        stopped = true; timers.forEach(clearTimeout); timers.clear(); stopRecorded = undefined;
        fallbackStop = speakGuidedNative(text, opts);
      };
      const play = (clip: RecordedClip, index: number) => {
        opts.onWord(index);
        current = playRecordedClip(clip, {
          rate: opts.mode === "ultraSlow" ? 0.85 : opts.mode === "paused" ? 0.92 : 1,
          onStart: () => { if (!stopped && run === speechRun) setSpeechActive(true); },
          onEnd: () => {
            if (stopped || run !== speechRun) return;
            if (tokens && index + 1 < tokens.length) {
              const next = tokens[index + 1];
              if (next) later(() => play(next, index + 1), opts.mode === "ultraSlow" ? ULTRA_SLOW_PAUSE_MS : 140);
            } else finish();
          },
          onError: fallback,
        });
        stopRecorded = current;
      };
      if (full) {
        let elapsed = 0;
        words.forEach((word, index) => {
          if (index > 0) later(() => opts.onWord(index), elapsed);
          elapsed += Math.max(360, word.length * 85);
        });
        play(full, 0);
      } else if (tokens?.[0]) play(tokens[0], 0);
      return () => { stopped = true; timers.forEach(clearTimeout); timers.clear(); current(); fallbackStop?.(); if (run === speechRun) cancelSpeech(); };
    }
  }
  return speakGuidedNative(text, opts);
}

function speakGuidedNative(text: string, opts: {
  mode: PlaybackMode;
  onWord: (index: number | null) => void;
  onEnd: () => void;
}): () => void {
  if (!synthAllowed()) { newSpeechRun(); opts.onWord(null); opts.onEnd(); return () => {}; }
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    opts.onEnd();
    return () => {};
  }
  const synth = window.speechSynthesis;
  const run = newSpeechRun();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const words = text.trim().split(/\s+/).filter(Boolean);
  const active = () => run === speechRun;
  const later = (fn: () => void, delay: number) => {
    const timer = setTimeout(() => { timers.delete(timer); if (active()) fn(); }, delay);
    timers.add(timer);
  };
  const finish = () => {
    if (!active()) return;
    timers.forEach(clearTimeout);
    timers.clear();
    opts.onWord(null);
    opts.onEnd();
  };
  const stop = () => {
    if (run === speechRun) cancelSpeech();
    timers.forEach(clearTimeout);
    timers.clear();
  };

  if (!words.length) { hardCancel(synth); finish(); return stop; }
  // Queue immediately when idle; after interrupting audio, wait the moment Android needs.
  afterCancel(synth, run, () => start());
  return stop;

  function start() {

  if (opts.mode === "paused" || opts.mode === "ultraSlow") {
    const ultra = opts.mode === "ultraSlow";
    let index = 0;
    const nextWord = () => {
      if (!active() || index >= words.length) { finish(); return; }
      opts.onWord(index);
      const word = words[index];
      if (!word) { finish(); return; }
      const u = utterance(word, synth, ultra ? ULTRA_SLOW_RATE : 0.72);
      u.onend = () => { index++; later(nextWord, ultra ? ULTRA_SLOW_PAUSE_MS : 140); };
      u.onerror = finish;
      queueSpeech(synth, u, run);
    };
    nextWord();
  } else {
    const u = utterance(text, synth, 0.95);
    let elapsed = 0;
    words.forEach((word, index) => {
      if (index > 0) later(() => opts.onWord(index), elapsed);
      elapsed += Math.max(360, word.length * 85);
    });
    u.onstart = () => { if (active()) opts.onWord(0); };
    u.onboundary = (event) => {
      if (!active() || typeof event.charIndex !== "number") return;
      let cursor = 0;
      let index = 0;
      words.forEach((word, i) => {
        if (event.charIndex >= cursor) index = i;
        cursor += word.length + 1;
      });
      opts.onWord(index);
    };
    u.onend = finish;
    u.onerror = finish;
    opts.onWord(0);
    queueSpeech(synth, u, run);
  }
  }
}

export const recognitionSupported = () =>
  typeof window !== "undefined" && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

export const speechLang = (target: "en" | "pt", loc: Locale) =>
  target === "en" ? "en-US" : loc === "br" ? "pt-BR" : "pt-PT";

export type ListenError = "no-speech" | "not-allowed" | "audio-capture" | "network" | "offline" | "language" | "unsupported" | "other";
export type ListenOpts = { onInterim?: (text: string) => void; onSpeech?: (speaking: boolean) => void; onError?: (e: ListenError) => void; onReady?: (ready: boolean) => void; silenceMs?: number; maxMs?: number; startGraceMs?: number };

/** Joins each final segment's k-th alternative into whole-utterance alternatives. */
export function combineAlternatives(segments: string[][]): string[] {
  const max = Math.max(0, ...segments.map((s) => s.length));
  const out: string[] = [];
  for (let k = 0; k < max; k++) out.push(segments.map((s) => s[k] ?? s[0] ?? "").join(" ").replace(/\s+/g, " ").trim());
  return [...new Set(out.filter(Boolean))];
}

/** Phones and tablets: continuous recognition is unreliable on mobile WebKit/Chrome, so use one sentence per session there. */
export const isMobileDevice = () => typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/** Time the learner gets to start speaking before an early "no-speech" is accepted. */
export const START_GRACE_MS = 8000;
/** Phones need this long after app audio stops before the mic can record cleanly. */
export const MOBILE_MIC_GAP_MS = 450;
/** How long a started recogniser may take to open the microphone before it is dropped for a fresh one. Phones start their voice service slowly. */
export const micOpenWaitMs = () => (isMobileDevice() ? 7000 : 4000);
/** A recogniser that never even reports "start" (permission prompt left open, dead engine). */
export const MIC_START_WAIT_MS = 20000;
const MIC_TRACE_KEY = "nanolingo:mic-trace";
/** What the phone's recogniser reported on the last capture (event names and seconds only, never what was said). */
export function lastMicTrace(): string | null {
  try { return localStorage.getItem(MIC_TRACE_KEY); } catch { return null; }
}
/** After the learner stops talking, how long a result may take before the turn closes itself. */
export const RESULT_WAIT_MS = 4000;

/**
 * Second language to try when the first attempt heard nothing: Android devices often lack the
 * en-US or pt-PT voice pack but have the generic "en" or pt-BR one. Plain silence only retries
 * when the engine gave up suspiciously fast.
 */
export function fallbackLang(lang: string, err: ListenError | null, seconds: number): string | null {
  const retry = err === "language" || err === "other" || (err === "no-speech" && seconds < 3);
  if (!retry) return null;
  if (lang === "pt-PT") return "pt-BR";
  if (lang.startsWith("en-")) return "en";
  return null;
}

const ERROR_MAP: Record<string, ListenError> = {
  "no-speech": "no-speech", "not-allowed": "not-allowed", "service-not-allowed": "not-allowed",
  "audio-capture": "audio-capture", network: "network", "language-not-supported": "language",
};

/**
 * Speech recognition with exclusive mic access (no parallel getUserMedia).
 * Desktop: continuous with a pause timeout. Mobile: single sentence, which those engines handle reliably.
 * An early "no-speech" inside the start grace window silently restarts listening, so a learner who
 * needs a second or two to begin is not cut off.
 */
export function listen(lang: string, opts: ListenOpts = {}): { promise: Promise<string[]>; stop: () => void } {
  const w = typeof window !== "undefined" ? (window as any) : undefined;
  const SR = w?.SpeechRecognition || w?.webkitSpeechRecognition;
  if (typeof SR !== "function") {
    // In-app browsers (WhatsApp, Facebook) and Firefox have no recognition engine.
    opts.onError?.("unsupported");
    return { promise: Promise.resolve([]), stop: () => {} };
  }
  let rec: any;
  try { rec = new SR(); } catch {
    opts.onError?.("unsupported");
    return { promise: Promise.resolve([]), stop: () => {} };
  }
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  // Newer Chrome can recognise on the device itself; use it offline when the engine offers it.
  if (offline && "processLocally" in rec) { try { rec.processLocally = true; } catch { /* unsupported */ } }
  else if (offline) {
    opts.onError?.("offline");
    return { promise: Promise.resolve([]), stop: () => {} };
  }
  let preempted = () => {};
  const release = acquireMicrophone(() => preempted());
  const mobile = isMobileDevice();
  rec.lang = lang;
  rec.continuous = !mobile;
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  const silenceMs = opts.silenceMs ?? 1800, maxMs = opts.maxMs ?? 15000, graceMs = opts.startGraceMs ?? START_GRACE_MS;
  let t0 = Date.now();
  let finals: string[][] = []; let interim: string[] = [];
  let silence: ReturnType<typeof setTimeout> | undefined;
  let stopped = false; let heardAny = false; let restarts = 0; let netRetries = 0;
  let lastErr: ListenError | null = null;
  let finishNow = () => {};
  let endWatch: ReturnType<typeof setTimeout> | undefined;
  // Some phones accept start()/stop() but never deliver onend: never leave the learner on a dead "listening" mic.
  const stop = () => { if (stopped) return; stopped = true; clearTimeout(silence); clearTimeout(cap); clearTimeout(startWatch); try { rec.stop(); } catch { /* already stopped */ } endWatch = setTimeout(() => finishNow(), 2000); };
  let audioOpened = false; let stalled = false;
  let startWatch: ReturnType<typeof setTimeout> | undefined;
  let resultWatch: ReturnType<typeof setTimeout> | undefined;
  const born = Date.now(); const trace: string[] = [];
  const mark = (name: string) => { if (trace.length < 40) trace.push(`${name} ${((Date.now() - born) / 1000).toFixed(1)}s`); };
  /** Recognition said it started but the microphone never opened: drop this engine so the caller retries with a fresh one. */
  const watchStart = (ms: number) => {
    clearTimeout(startWatch);
    startWatch = setTimeout(() => {
      if (stopped || audioOpened || heardAny || finals.length || interim.length) return;
      stalled = true; lastErr = "other"; mark("stalled");
      try { rec.abort?.(); } catch { /* ended */ }
      endWatch = setTimeout(() => finishNow(), 1000);
    }, ms);
  };
  /** "Speak now" only on proof that the phone is recording: the hardware opened, or it already heard something. */
  const opened = (event: string) => {
    mark(event);
    if (audioOpened) return;
    audioOpened = true; t0 = Date.now(); clearTimeout(startWatch); opts.onReady?.(true);
  };
  const cap = setTimeout(stop, maxMs);
  preempted = () => { stop(); try { rec.abort?.(); } catch { /* already ended */ } };
  const promise = new Promise<string[]>((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return; done = true; clearTimeout(silence); clearTimeout(cap); clearTimeout(startWatch); clearTimeout(endWatch); clearTimeout(resultWatch); opts.onSpeech?.(false); opts.onReady?.(false);
      release();
      try { localStorage.setItem(MIC_TRACE_KEY, `${lang}: ${trace.join(" · ") || "sem eventos"}`); } catch { /* storage unavailable */ }
      const out = combineAlternatives(interim.length ? [...finals, interim] : finals);
      if (!out.length && lastErr) opts.onError?.(lastErr);
      else if (!out.length && !stopped) opts.onError?.("no-speech");
      resolve(out);
    };
    // The phone's audio hardware takes 300-800 ms to open: only signal "speak now" once it really records.
    // "start" only means the request was accepted (phones report it before the voice service is up): never
    // show "speak now" on a timer, because the learner then talks to a microphone that is not recording.
    rec.onstart = () => { mark("start"); t0 = Date.now(); if (!audioOpened) watchStart(micOpenWaitMs()); };
    finishNow = finish;
    rec.onaudiostart = () => opened("audiostart");
    rec.onspeechstart = () => { opened("speechstart"); heardAny = true; opts.onSpeech?.(true); };
    rec.onsoundstart = () => { opened("soundstart"); opts.onSpeech?.(true); };
    // Some phones hear the learner but never deliver a result or an end: close the turn instead of hanging open.
    rec.onspeechend = () => { mark("speechend"); opts.onSpeech?.(false); clearTimeout(resultWatch); resultWatch = setTimeout(() => { if (!done && !finals.length && !interim.length) stop(); }, RESULT_WAIT_MS); };
    rec.onresult = (e: any) => {
      clearTimeout(resultWatch);
      opened("result");
      heardAny = true; lastErr = null;
      finals = []; interim = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i]; const alts = Array.from(r as ArrayLike<{ transcript: string }>).map((x) => x.transcript.trim());
        if (r.isFinal) finals.push(alts); else interim = alts;
      }
      opts.onSpeech?.(true);
      opts.onInterim?.([...finals.map((f) => f[0] ?? ""), interim[0] ?? ""].join(" ").trim());
      if (!mobile) { clearTimeout(silence); silence = setTimeout(stop, silenceMs); }
    };
    rec.onerror = (e: any) => {
      mark(`error:${String(e?.error)}`);
      if (e?.error === "aborted") return;
      const mapped = ERROR_MAP[e?.error as string] ?? "other";
      // A restart outside the tap gesture can be refused on iOS: that is still silence, not a blocked mic.
      lastErr = mapped === "not-allowed" && restarts > 0 ? "no-speech" : mapped;
    };
    rec.onend = () => {
      mark("end"); clearTimeout(resultWatch); clearTimeout(startWatch);
      if (stalled) { lastErr = "other"; finish(); return; }
      const early = !heardAny && !finals.length && !interim.length && Date.now() - t0 < graceMs;
      if (!stopped && early && restarts < 3 && (lastErr === null || lastErr === "no-speech")) {
        restarts++; lastErr = null; audioOpened = false; opts.onReady?.(false);
        setTimeout(() => {
          if (stopped) return finish();
          try { watchStart(MIC_START_WAIT_MS); rec.start(); } catch { finish(); }
        }, 700);
        return;
      }
      // Mobile voice servers drop single requests on weak data: retry twice while still online.
      if (!stopped && lastErr === "network" && netRetries < 2 && !heardAny && navigator.onLine !== false) {
        netRetries++; lastErr = null; audioOpened = false; opts.onReady?.(false);
        setTimeout(() => { if (stopped) return finish(); try { watchStart(MIC_START_WAIT_MS); rec.start(); } catch { finish(); } }, 400);
        return;
      }
      finish();
    };
  });
  try { watchStart(MIC_START_WAIT_MS); rec.start(); } catch { lastErr = "other"; stop(); release(); rec.onend(); }
  return { promise, stop };
}

export const LISTEN_MESSAGES: Record<ListenError, string> = {
  "no-speech": "Não ouvi nada desta vez. Toca no microfone e fala depois do sinal “A ouvir…”, um pouco mais perto do telemóvel.",
  "not-allowed": "O microfone está bloqueado. Toca no cadeado 🔒 junto ao endereço, ativa o Microfone e tenta de novo.",
  "audio-capture": "Não encontrei o microfone. Fecha outras apps que o estejam a usar (chamadas, gravador) e tenta de novo.",
  network: "A ligação ao serviço de voz falhou. Toca para tentar outra vez ou responde pelo teclado.",
  offline: "Este aparelho não reconhece voz sem internet. Podes continuar a aula pelo teclado.",
  language: "Este aparelho não reconhece este idioma por voz. Responde pelo teclado.",
  unsupported: "Este navegador não reconhece voz. Abre no Chrome ou Safari, ou continua pelo teclado.",
  other: "Algo correu mal com o microfone. Toca para tentar outra vez ou usa o teclado.",
};

let ctx: AudioContext | null = null;
export type Sfx = "ok" | "wrong" | "close" | "combo" | "win";
const SFX: Record<Sfx, { f: number[]; type: OscillatorType; gap: number }> = {
  ok: { f: [660, 990], type: "triangle", gap: 0.08 },
  wrong: { f: [392, 330], type: "sine", gap: 0.14 },
  close: { f: [523, 587, 523], type: "sine", gap: 0.1 },
  combo: { f: [784, 988, 1175, 1568], type: "triangle", gap: 0.07 },
  win: { f: [523, 659, 784, 1047, 1319], type: "triangle", gap: 0.1 },
};
/** Crisp synthesized game sounds (Web Audio, no files). */
export function sfx(kind: Sfx) {
  try {
    ctx ??= new AudioContext();
    const c = ctx; const { f, type, gap } = SFX[kind];
    f.forEach((freq, i) => {
      const o = c.createOscillator(); const g = c.createGain();
      o.frequency.value = freq; o.type = type;
      const t = c.currentTime + i * gap;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      o.connect(g).connect(c.destination); o.start(t); o.stop(t + 0.27);
    });
  } catch { /* ignore */ }
}
export const tone = (ok: boolean) => sfx(ok ? "ok" : "wrong");

/**
 * Mobile Safari/Chrome only allow speech after a user gesture. The first tap anywhere speaks a
 * silent utterance so later automatic lesson audio is allowed to play instead of staying silent.
 */
let primed = false;
let primedByGesture = false;
export const speechPrimed = () => primedByGesture;
/**
 * iOS/Android only allow speech that first started inside a real activation gesture. A touch's
 * pointerdown is not one: prime on click/touchend/keydown, so lessons opened by a tap can talk at once.
 */
export function primeSpeechOnFirstTap() {
  if (primed || typeof window === "undefined") return;
  primed = true;
  const events = ["click", "touchend", "keydown"] as const;
  const unlock = (event: Event) => {
    events.forEach((type) => window.removeEventListener(type, unlock, true));
    primedByGesture = true;
    if (!legacySpeechTest()) return;
    try {
      const synth = window.speechSynthesis;
      synth.resume();
      // Começar speaks the real tutor instruction in this same gesture. Do not insert a silent
      // utterance that the instruction would immediately have to cancel (Android may drop both).
      if (event.target instanceof Element && event.target.closest('[data-speech-starts="true"]')) return;
      if (synth.speaking || synth.pending) return;
      const u = new SpeechSynthesisUtterance(" "); u.volume = 0; synth.speak(u);
    } catch { /* ignore */ }
  };
  events.forEach((type) => window.addEventListener(type, unlock, true));
}
