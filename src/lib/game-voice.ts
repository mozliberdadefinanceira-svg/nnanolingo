import { cancelSpeech } from "./speech";

/** Dictation uses the installed named voices when available, with a same-language offline fallback. */
export function speakDictation(text: string, language: "pt" | "en") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  cancelSpeech();
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = language === "pt" ? "pt-BR" : "en-US";
  const wanted = language === "pt" ? "francisca" : "jennifer";
  const voices = synth.getVoices();
  const named = voices.find((voice) => voice.name.toLowerCase().includes(wanted) && voice.lang.toLowerCase().startsWith(language));
  const fallback = voices.find((voice) => voice.lang.toLowerCase().replace("_", "-") === lang) ?? voices.find((voice) => voice.lang.toLowerCase().startsWith(language));
  utterance.voice = named ?? fallback ?? null;
  utterance.lang = named?.lang ?? fallback?.lang ?? lang;
  utterance.rate = 0.86;
  window.setTimeout(() => synth.speak(utterance), 260);
}
