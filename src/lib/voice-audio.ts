import pack from './voice-pack.json';
import greetingsPack from './voice-pack-greetings.json';
import franciscaPack from './voice-pack-francisca.json';
import { assetUrl } from './asset-url';
import { audioKey, type AudioKeyPart } from './audio-key';
export type WordTiming = { text: string; start: number; end: number };
export type VoiceRecording = { key: string; url: string; start: number; end: number; words: WordTiming[]; voice: string; rate: string };
// Pending guidance is independent of the Class 1 teaching voice and overrides only exact instructions.
const recordings = [...pack, ...franciscaPack] as VoiceRecording[];
export const VOICE_AUDIO: Record<string, VoiceRecording> = Object.fromEntries(recordings.map(row => [row.key, { ...row, url: assetUrl(row.url) }]));
const normalizedKey = (parts: AudioKeyPart[]) => audioKey(parts.map(part => ({...part, text: part.text.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?:;]+/g,'').trim()})));
const aliases = new Map<string, VoiceRecording>();
for (const [key, row] of Object.entries(VOICE_AUDIO)) {
 const pairs = JSON.parse(key) as [string,string][];
 aliases.set(normalizedKey(pairs.map(([text,lang]) => ({text,lang}))), row);
}
/** Class 1 switches to its own single-voice pack: Sulafat for both languages in all ten themes. */
const indexPack = (rows: VoiceRecording[]) => {
 const exact: Record<string, VoiceRecording> = Object.fromEntries(rows.map(row => [row.key, { ...row, url: assetUrl(row.url) }]));
 const loose = new Map<string, VoiceRecording>();
 for (const [key, row] of Object.entries(exact)) loose.set(normalizedKey((JSON.parse(key) as [string,string][]).map(([text,lang]) => ({text,lang}))), row);
 return { exact, loose };
};
const SCOPES = { greetings: indexPack(greetingsPack as VoiceRecording[]) };
/** Sulafat takes for Classes 2–16 and the B1/B2 listening; preferred over older voices outside a scope. */
let CURRICULUM = indexPack([]);
let curriculumReady = false;
let curriculumLoad: Promise<void> | undefined;
export const curriculumVoicesReady = () => curriculumReady;
/**
 * The Sulafat catalogs are a separate download (see voice-curriculum.ts). Every screen that plays
 * lesson lines awaits this first; a failed download resolves too, so navigation never hangs, and the
 * next call tries again.
 */
export function loadCurriculumVoices(): Promise<void> {
 if (curriculumReady) return Promise.resolve();
 return curriculumLoad ??= import('./voice-curriculum').then(module => {
  CURRICULUM = indexPack(module.CURRICULUM_ROWS as VoiceRecording[]); curriculumReady = true;
 }).catch(() => { curriculumLoad = undefined; });
}
// Tests and scripts read recordings synchronously; the application loads them after the first screen.
if (import.meta.env?.MODE === "test") await loadCurriculumVoices();
export type VoiceScope = keyof typeof SCOPES | "foundation";
let scope: VoiceScope | null = null;
export const setVoiceScope = (next: VoiceScope | null) => { scope = next; };
export const voiceScope = () => scope;
export const voiceClip = (parts: AudioKeyPart[]) => {
 if (parts.some(part => part.voiceRole === "conversation")) return undefined;
  const scoped = scope === "greetings" ? SCOPES.greetings : undefined;
  if (scope === "foundation") {
    const key = audioKey(parts);
    return CURRICULUM.exact[key] ?? CURRICULUM.loose.get(normalizedKey(parts));
  }
  if (scoped && parts.length === 1 && parts[0]?.brisk) {
  const fast = [{ text: parts[0].text, lang: `${parts[0].lang}-brisk` }];
  const hit = scoped.exact[audioKey(fast)] ?? scoped.loose.get(normalizedKey(fast));
  if (hit) return hit;
 }
 if (scoped) return scoped.exact[audioKey(parts)] ?? scoped.loose.get(normalizedKey(parts));
 return CURRICULUM.exact[audioKey(parts)] ?? CURRICULUM.loose.get(normalizedKey(parts)) ?? VOICE_AUDIO[audioKey(parts)] ?? aliases.get(normalizedKey(parts));
};
/** Sulafat English is recorded at native American speed; only explicit slow buttons may slow it. */
export const nativeSpeedEnglish = (parts: AudioKeyPart[]) => parts.length > 0 && parts.every(part => part.lang.startsWith('en')) &&
 (voiceScope() !== null || (!scope && !!voiceClip(parts) && (CURRICULUM.exact[audioKey(parts)] ?? CURRICULUM.loose.get(normalizedKey(parts))) !== undefined));
// Prepare the active first-class narrations and guidance before downloading legacy collections.
export const voiceAudioUrls = () => [...new Set([
 ...Object.values(SCOPES.greetings.exact).map(row => row.url),
 ...franciscaPack.map(row => assetUrl(row.url)),
 ...Object.values(CURRICULUM.exact).map(row => row.url),
 ...Object.values(VOICE_AUDIO).map(row => row.url),
])];
/** Match display tokens to the provider's real word boundaries, including contractions and punctuation. */
export function alignDisplayWords(text: string, timings: WordTiming[]): WordTiming[] {
 const clean = (value:string) => value.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 let spokenCursor=0;
 const spans=timings.map(word => { const start=spokenCursor; spokenCursor+=clean(word.text).length; return {start,end:spokenCursor,word}; });
 let cursor=0;
 return text.split(/\s+/).filter(Boolean).map(token => {
  const start=cursor; cursor+=clean(token).length;
  const matches=spans.filter(span => span.end>start&&span.start<cursor);
  const adjacent=spans.filter(span => span.end <= cursor).at(-1)?.word ?? spans[0]?.word;
  const first=matches[0]?.word ?? adjacent; const last=matches.at(-1)?.word ?? adjacent;
  return {text:token,start:first?.start??timings.at(-1)?.end??0,end:last?.end??first?.end??timings.at(-1)?.end??0};
 });
}

/** Assessment audio only selects complete English takes from the Class 1 pack. */
export const classOneEnglishRecorded = (text: string) => !!(SCOPES.greetings.loose.get(normalizedKey([{text,lang:"en-US"}])) || SCOPES.greetings.loose.get(normalizedKey([{text,lang:"en-US-brisk"}])));
