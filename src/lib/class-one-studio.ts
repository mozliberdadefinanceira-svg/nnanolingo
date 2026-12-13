import type { SpokenPart } from "@/lib/speech";
import { voiceClip, alignDisplayWords, type WordTiming } from "./voice-audio";

export type StudioCaptionPlace = "teacher" | "student";
export type StudioCue = {
  index: number;
  start: number;
  end: number;
  text: string;
  english: boolean;
  place: StudioCaptionPlace;
  speaker: "teacher" | "student";
  keys: string[];
  words?: WordTiming[];
};
export type StudioFrame = {
  cue: StudioCue | undefined;
  localTime: number;
  progress: number;
  beat: number;
};

const bare = (word: string) => word.replace(/[^\p{L}']/gu, "").toLowerCase();
const ENGLISH_SMALL_WORDS = new Set(["a", "am", "and", "are", "do", "i", "in", "is", "it", "my", "the", "to", "you"]);
const PORTUGUESE_KEYS = new Set([
  "manhã", "tarde", "noite", "chegada", "despedida", "sempre", "qualquer", "nome", "cidade",
  "pergunta", "resposta", "significa", "também", "perto", "longe", "pessoa", "objeto", "animal",
  "singulares", "singular", "contar", "contável", "género", "educado", "cortesia", "ajuda",
  "entendo", "entendeste", "repetir", "tenho", "tem", "am", "are", "have", "has", "water",
  "memória", "pista", "língua", "sopro", "som", "vogal", "final", "lábios", "conversa",
  "palavra", "primeira", "segunda", "sinal", "cabeça", "confiança", "informação", "mensagem",
  "equipa", "regra", "letras", "cama", "mesa", "telefone", "água", "carro", "gesto", "pedido", "mapa", "espaço", "porta",
  "apresentação", "erro", "licença", "seta", "educação",
]);

/** A stable estimate is useful before metadata arrives; recorded progress replaces it immediately. */
export const studioPartWeight = (part: SpokenPart) => Math.max(900, part.text.length * 72);
export const estimateStudioDuration = (parts: SpokenPart[]) => {
  const clips = parts.map(part => voiceClip([part]));
  if (clips.length && clips.every(clip => clip)) return clips.reduce((total, clip) => total + (clip ? clip.end - clip.start : 0), 0);
  return parts.reduce((total, part) => total + studioPartWeight(part), 0) / 1000;
};

export type StudioSpeaker = "teacher" | "student";
const CAPTION_MAX_WORDS = 6;

/** One short sentence per balloon: long sentences split at punctuation, then into even word groups. */
export function captionChunks(text: string, maxWords = CAPTION_MAX_WORDS): string[] {
  const out: string[] = [];
  const sentences = text.trim().split(/(?<=[.!?…])\s+/).filter(Boolean);
  for (const sentence of sentences) {
    const clauses = sentence.split(/(?<=[,;:])\s+/).filter(Boolean);
    let buffer: string[] = [];
    const flush = () => { if (buffer.length) out.push(buffer.join(" ")); buffer = []; };
    for (const clause of clauses) {
      const words = clause.split(/\s+/).filter(Boolean);
      if (buffer.length + words.length <= maxWords) { buffer.push(...words); continue; }
      flush();
      if (words.length <= maxWords) { buffer.push(...words); continue; }
      const groups = Math.ceil(words.length / maxWords);
      const size = Math.ceil(words.length / groups);
      for (let i = 0; i < words.length; i += size) out.push(words.slice(i, i + size).join(" "));
    }
    flush();
  }
  return out.length ? out : [text];
}

function captionKeys(part: SpokenPart, vocabulary: Set<string>) {
  const english = part.lang.toLowerCase().startsWith("en");
  return part.text
    .split(/\s+/)
    .filter((word) => {
      const clean = bare(word);
      if (!clean) return false;
      if (english) return clean.length >= 2 && !ENGLISH_SMALL_WORDS.has(clean);
      return (clean.length >= 3 && PORTUGUESE_KEYS.has(clean)) || vocabulary.has(clean);
    })
    .map(bare);
}

/** Divide the real narration clock between spoken parts, then between their short balloons. */
export function classOneStudioCues(parts: SpokenPart[], duration?: number): StudioCue[] {
  const clips = parts.map(part => voiceClip([part]));
  if (clips.length && clips.every(clip => clip && clip.words.length)) {
    let offset = 0;
    return parts.flatMap((part, index) => {
      const clip = clips[index];
      if (!clip) return [];
      const words = alignDisplayWords(part.text, clip.words);
      const speaker = part.speaker ?? "teacher";
      const english = part.lang.startsWith("en");
      const keys = captionKeys(part, new Set());
      const cues: StudioCue[] = [];
      let position = 0;
      for (const chunk of captionChunks(part.text)) {
        const count = chunk.split(/\s+/).length;
        const group = words.slice(position, position + count).map(word => ({...word, start: word.start + offset, end: word.end + offset}));
        position += count;
        const first = group[0]; const last = group.at(-1);
        if (first && last) cues.push({ index, start: first.start, end: last.end, text: chunk, english, speaker, place: speaker, keys, words: group });
      }
      offset += clip.end - clip.start;
      return cues;
    });
  }
  const weights = parts.map(studioPartWeight);
  const totalWeight = weights.reduce((total, weight) => total + weight, 0) || 1;
  const total = Math.max(0.1, duration && duration > 0 ? duration : totalWeight / 1000);
  const vocabulary = new Set(
    parts
      .filter((part) => part.lang.toLowerCase().startsWith("en"))
      .flatMap((part) => part.text.split(/\s+/).map(bare))
      .filter((word) => word.length >= 2 && !ENGLISH_SMALL_WORDS.has(word)),
  );
  let cursor = 0;
  let englishCount = 0;
  const cues: StudioCue[] = [];
  parts.forEach((part, index) => {
    const span = ((weights[index] ?? 1) / totalWeight) * total;
    const english = part.lang.toLowerCase().startsWith("en");
    const speaker: StudioSpeaker = part.speaker ?? (english ? (englishCount++ % 2 ? "student" : "teacher") : "teacher");
    const keys = captionKeys(part, vocabulary);
    const chunks = captionChunks(part.text);
    const chunkTotal = chunks.reduce((sum, chunk) => sum + chunk.length, 0) || 1;
    chunks.forEach((chunk) => {
      const start = cursor;
      cursor += (chunk.length / chunkTotal) * span;
      cues.push({ index, start, end: cursor, text: chunk, english, place: speaker, speaker, keys });
    });
  });
  return cues;
}

export function classOneStudioFrame(parts: SpokenPart[], elapsed: number, duration: number): StudioFrame {
  const cues = classOneStudioCues(parts, duration);
  const total = duration > 0 ? duration : cues.at(-1)?.end ?? estimateStudioDuration(parts);
  const time = Math.max(0, Math.min(total, elapsed));
  const timed = cues.some(cue => cue.words);
  const cue = cues.find((item) => time >= item.start && time < item.end) ?? (timed || time >= total ? undefined : cues[0]);
  return {
    cue,
    localTime: cue ? Math.max(0, time - cue.start) : 0,
    progress: total > 0 ? Math.min(1, time / total) : 0,
    beat: cue?.index ?? cues.filter(item => item.start <= time).at(-1)?.index ?? 0,
  };
}

export function studioCaptionWords(cue: StudioCue, localTime: number) {
  if (cue.words) return cue.words.map(word => ({
    text: word.text, key: cue.keys.includes(bare(word.text)),
    state: cue.start + localTime < word.start ? "pending" : cue.start + localTime < word.end ? "active" : "spoken",
  } as const));
  const words = cue.text.split(/\s+/).filter(Boolean);
  const weights = words.map((word) => Math.max(2, bare(word).length) + 1);
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
  const span = Math.max(0.1, cue.end - cue.start);
  const keys = new Set(cue.keys);
  let accumulated = 0;
  return words.map((text, index) => {
    const start = (accumulated / total) * span;
    accumulated += weights[index] ?? 1;
    const end = (accumulated / total) * span;
    return {
      text,
      key: keys.has(bare(text)),
      state: localTime >= start + 0.02 ? (localTime < end ? "active" : "spoken") : "pending",
    } as const;
  });
}
