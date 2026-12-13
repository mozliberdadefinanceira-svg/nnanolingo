import { assetUrl } from "@/lib/asset-url";
import { RECORDED_AUDIO, type RecordedClip } from "./recorded-audio";
import { audioKey, type AudioKeyPart } from "./audio-key";
import prompts from "./lesson-prompts.json";
import promptAsset from "@/assets/audio/lesson-prompts.mp3.asset.json";
import { voiceClip, voiceAudioUrls, voiceScope } from "./voice-audio";

export type { RecordedClip } from "./recorded-audio";
const extras: Record<string, RecordedClip> = {};
for (const prompt of prompts) for (const lang of ["pt-PT", "pt-BR"]) {
  extras[audioKey([{ text: prompt.text, lang }])] = { url: assetUrl(promptAsset.url), start: prompt.start, end: prompt.end };
}

/** Legacy engine tests remain isolated from the recorded-only application. */
export const legacySpeechTest = () => import.meta.env.MODE === "test" && typeof window !== "undefined" &&
  (window as unknown as { __NANOLINGO_NATIVE_TTS_TEST__?: boolean }).__NANOLINGO_NATIVE_TTS_TEST__ === true;

const normalizedKey = (parts: AudioKeyPart[]) => audioKey(parts.map((part) => ({
  text: part.text.toLowerCase().replace(/[’‘]/g, "'").replace(/[.,!?:;]+/g, "").trim(), lang: part.lang,
})));
const normalized = new Map<string, RecordedClip>();
for (const [key, clip] of Object.entries({ ...RECORDED_AUDIO, ...extras })) {
  const pairs = JSON.parse(key) as [string, string][];
  normalized.set(normalizedKey(pairs.map(([text, lang]) => ({ text, lang }))), clip);
}

export function recordedClip(parts: AudioKeyPart[], includeDuringTests = false): RecordedClip | undefined {
  if (!includeDuringTests && legacySpeechTest()) return;
  const scoped = voiceClip(parts);
  // The Class 1 scope is intentionally strict: never substitute Ava, Jenny or the browser for Sulafat.
  if (voiceScope() === "greetings") return scoped;
  return scoped ?? extras[audioKey(parts)] ?? RECORDED_AUDIO[audioKey(parts)] ?? normalized.get(normalizedKey(parts));
}

/** Reuse whole bilingual turns where possible, otherwise compose the longest exact recorded groups. */
export function recordedSequence(parts: AudioKeyPart[], includeDuringTests = false): RecordedClip[] | undefined {
  const output: RecordedClip[] = [];
  for (let i = 0; i < parts.length;) {
    const part = parts[i];
    const replacement = part && (includeDuringTests || !legacySpeechTest()) ? voiceClip([part]) : undefined;
    if (replacement) { output.push(replacement); i++; continue; }
    if (voiceScope() === "greetings") return;
    let found = false;
    for (let end = parts.length; end > i; end--) {
      if ((includeDuringTests || !legacySpeechTest()) && parts.slice(i, end).some((part) => voiceClip([part]))) continue;
      const clip = recordedClip(parts.slice(i, end), includeDuringTests);
      if (clip) { output.push(clip); i = end; found = true; break; }
    }
    if (!found) return;
  }
  return output;
}

/** Portuguese packs come per country (…-mz.mp3, …-br.mp3): a learner downloads only their own. */
const otherLocalePack = (url: string, locale?: "mz" | "br") => !!locale && new RegExp(`-${locale === "br" ? "mz" : "br"}\\.mp3$`).test(url);
export const lessonAudioUrls = (locale?: "mz" | "br") => [...new Set([
  ...voiceAudioUrls(),
  assetUrl(promptAsset.url),
  ...Object.values(RECORDED_AUDIO).filter((clip) => /shared|class1|level-1-/.test(clip.url)).map((clip) => clip.url),
  ...Object.values(RECORDED_AUDIO).map((clip) => clip.url),
])].filter((url) => !otherLocalePack(url, locale));
