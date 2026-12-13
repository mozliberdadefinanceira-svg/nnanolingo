/** Learner-chosen speaking pace, applied to every recorded clip and synthesised utterance. */
export type SpeechPace = "calm" | "normal";
let pace: SpeechPace = "normal";
export const setSpeechPace = (value: SpeechPace | undefined) => { pace = value === "calm" ? "calm" : "normal"; };
export const paceFactor = () => (pace === "calm" ? 0.85 : 1);
