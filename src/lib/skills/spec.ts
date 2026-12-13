export type ComprehensionQuestion = { prompt: string; answer: string };

export type ReadingActivity = {
  title: string;
  instructions: string;
  text: string;
  questions: ComprehensionQuestion[];
  source?: { label: string; url: string };
};

export type ListeningActivity = {
  title: string;
  duration: string;
  instructions: string;
  questions: ComprehensionQuestion[];
  /** Authored classroom audio, spoken by the device when no human recording is specified. */
  script?: string;
  /** Real human recording. The visible source is required for every external recording. */
  recording?: { url: string; title: string; creator: string; sourceUrl: string };
  transcript?: string;
};

export type WritingActivity = {
  id: string;
  title: string;
  prompt: string;
  minWords?: number;
  maxWords?: number;
  /** Class 8 also practices the American personal-data form before the message. */
  americanForm?: boolean;
  /** Optional source text for summaries, paraphrases and synthesis. */
  source?: string;
};

export type MediationActivity = {
  title: string;
  prompt: string;
  source: string;
  sourceLanguage: "pt" | "en";
  targetLanguage: "pt" | "en";
};

export type ConversationActivity = {
  title: string;
  goal: string;
  opening: string;
};

export type PronunciationActivity = {
  title: string;
  instructions: string;
  examples: { en: string; guide: string; note: string }[];
};

export type SkillClass = {
  classNumber: number;
  title: string;
  reading: ReadingActivity;
  writing: WritingActivity[];
  conversation: ConversationActivity;
  listening?: ListeningActivity;
  mediation?: MediationActivity;
  pronunciation?: PronunciationActivity;
};

export type SkillKind = "reading" | "writing" | "listening" | "pronunciation" | "mediation" | "conversation" | "project";

export const skillKinds = (activity: SkillClass): SkillKind[] => [
  "reading",
  "writing",
  ...(activity.listening ? ["listening" as const] : []),
  ...(activity.pronunciation ? ["pronunciation" as const] : []),
  ...(activity.mediation ? ["mediation" as const] : []),
  "conversation",
  ...(activity.classNumber === 24 ? ["project" as const] : []),
];
