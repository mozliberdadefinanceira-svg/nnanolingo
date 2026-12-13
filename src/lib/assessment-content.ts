import { CLASS_TEXTS } from "./class-assessment-texts";
import { CLASS_READING_FOLLOWUPS } from "./class-reading-followups";
import { classOneEnglishRecorded } from "./voice-audio";
import { CLASS_ONE_COMBOS } from "./class-one-experience";
import { LEVELS, enAnswers, ptAnswers, ptOf, shuffle, type Locale, type Word } from "./content";
import type { Checkpoint } from "./progress";
export type ActivityKind =
  | "translate"
  | "choose"
  | "interview"
  | "build"
  | "gap"
  | "reply"
  | "listen-choice"
  | "flash"
  | "conversation";
export type Activity = {
  id: string;
  kind: ActivityKind;
  word: Word;
  target: "en" | "pt";
  prompt: string;
  audio?: string;
  audioParts?: string[];
  options?: string[];
  correctOption?: string;
  tokens?: string[];
  gap?: string;
  seconds: number;
  accepted: string[];
  topics: string[];
  passage?: string;
  explanation?: string;
  requireRead?: boolean;
  translateAfter?: boolean;
};
function bank(level: number, part: Checkpoint = "final") {
  const topics = LEVELS.find((l) => l.n === level)?.topics ?? [];
  const middle = Math.ceil(topics.length / 2);
  const allowed = part === "meio" ? topics.slice(0, middle) : topics;
  return allowed
    .flatMap((t, i) =>
      [
        ...t.words,
        ...(t.combos ?? []),
        ...(level === 1
          ? (CLASS_ONE_COMBOS[t.id] ?? [])
              .filter((c) => c.id !== "combo-excuse-help")
              .map((c) => ({
                id: c.id,
                en: c.en,
                pt: c.pt,
                alt: c.acceptedPt,
                altEn: c.acceptedEn,
              }))
          : []),
      ].map((word) => ({ word, topics: [t.id], recent: i >= middle })),
    )
    .filter(
      (x) =>
        !/^(My name is|I live in|I am|You are|He, she, it|I have|You have)$/i.test(
          x.word.en.trim(),
        ),
    );
}
const similar = (s: string, pool: string[], count: number) =>
  [...new Set(pool.filter((x) => x !== s))]
    .sort((a, b) => Math.abs(a.length - s.length) - Math.abs(b.length - s.length))
    .slice(0, count);
function oral(
  word: Word,
  topics: string[],
  kind: ActivityKind,
  locale: Locale,
  i: number,
): Activity {
  const target = kind === "translate" && i % 2 ? "pt" : "en";
  return {
    id: `${kind}-${i}-${word.id}`,
    kind,
    word,
    topics,
    target,
    prompt: target === "en" ? ptOf(word, locale) : word.en,
    seconds: kind === "flash" ? 16 : 12,
    accepted: target === "en" ? enAnswers(word) : ptAnswers(word),
  };
}
const interviewPairs = [
  {
    prompt: "Hello, how are you?",
    answers: ["I'm good, and you?", "I'm fine, and you?", "I'm good", "I'm fine", "I am fine"],
    pt: "Responde ao cumprimento.",
  },
  {
    prompt: "Thank you",
    answers: ["You're welcome", "You are welcome"],
    pt: "Responde com educação.",
  },
  { prompt: "See you later", answers: ["See you later", "Goodbye", "Bye"], pt: "Despede-te." },
  { prompt: "What is your name?", answers: [], pt: "Diz o teu nome." },
  { prompt: "Where do you live?", answers: [], pt: "Diz onde moras." },
];
export function interviewAnswer(prompt: string, heard: string) {
  if (
    /\b(ola|obrigad[oa]|estou|meu nome|moro|nao|sim)\b/i.test(
      heard.normalize("NFD").replace(/\p{M}/gu, ""),
    )
  )
    return false;
  if (prompt === "What is your name?") return /^(my name is|i am|i'm)\s+\S+/i.test(heard.trim());
  if (prompt === "Where do you live?") return /^i (live|am living) in\s+\S+/i.test(heard.trim());
  return false;
}
function interview(base: Activity, index: number, audio: boolean): Activity {
  const pair = interviewPairs[index % interviewPairs.length];
  if (!pair) return base;
  return {
    ...base,
    kind: audio ? "reply" : "interview",
    prompt: pair.prompt,
    accepted: pair.answers,
    ...(audio ? { audio: pair.prompt } : {}),
    target: "en",
  };
}
export function exerciseActivities(level: number, part: Checkpoint, locale: Locale): Activity[] {
  const all = bank(level, part).filter(x => !x.word.en.includes(", she"));
  const singles = all.filter(x => x.word.en.trim().split(/\s+/).length === 1);
  const animals = level === 7 ? shuffle(singles.filter(x => /^(Dog|Cat)$/i.test(x.word.en))) : [];
  const words = [...animals.slice(0, 1), ...shuffle(singles.filter(x => !animals.slice(0, 1).includes(x)))];
  const previous = level > 1 ? shuffle(bank(level - 1)) : [];
  const sentences = all.filter(x => x.word.en.trim().split(/\s+/).length >= 2);
  const pool = sentences.length ? sentences : all;
  if (!pool.length) return [];
  const recent = shuffle(pool.filter((x) => x.recent)),
    early = shuffle(pool.filter((x) => !x.recent));
  const balanced = (items: typeof pool, count: number) => {
    const ids = [...new Set(items.flatMap((x) => x.topics))];
    return Array.from({ length: count }, (_, i) => {
      const group = items.filter((x) => x.topics.includes(ids[i % ids.length] ?? ""));
      return group[Math.floor(i / ids.length) % group.length];
    }).filter((x): x is (typeof pool)[number] => !!x);
  };
  const weighted =
    part === "final" && recent.length
      ? [...balanced(recent, 14), ...balanced(early, 6)]
      : balanced(shuffle(pool), 20);
  return Array.from({ length: 20 }, (_, i) => {
    const singleAt = [4, 9, 14, 15].indexOf(i);
    const x = i >= 16 && previous.length ? previous[(i - 16) % previous.length] : singleAt >= 0 && words.length ? words[singleAt % words.length] : weighted[i % weighted.length];
    if (!x) throw new Error("Conteúdo vazio");
    const kind: ActivityKind = level >= 8 ? i % 5 === 0 ? "choose" : i % 5 === 1 ? "gap" : i % 5 === 2 ? "build" : i % 5 === 3 ? "translate" : "reply" : i % 5 < 2 ? "translate" : i % 5 < 4 ? "choose" : "interview";
    const a = oral(x.word, x.topics, kind, locale, i);
    if (x.word.en.trim().split(/\s+/).length === 1) return { ...a, kind: "translate", target: "en", prompt: ptOf(x.word, locale), accepted: enAnswers(x.word) };
    if (i % 10 === 2 && part === "final") {
      const text = CLASS_TEXTS[level];
      const question = i >= 10 ? CLASS_READING_FOLLOWUPS[level] ?? text : text;
      if (text && question) return { ...a, kind: "choose", passage: text.text, prompt: question.question, options: shuffle([question.answer, ...question.distractors]), correctOption: question.answer, accepted: [question.answer], explanation: question.why, requireRead: true };
    }
    if (i % 5 === 3 || kind === "gap") {
      const tokens = x.word.en.split(/\s+/), at = Math.min(tokens.length - 1, level >= 8 ? Math.floor(tokens.length / 2) : 1), missing = tokens[at] ?? "";
      const choices = [...new Set(pool.flatMap(y => y.word.en.split(/\s+/)).filter(t => t !== missing))];
      return { ...a, kind: "gap", target: "en", gap: tokens.map((t, j) => j === at ? "____" : t).join(" "), prompt: "Completa a frase.", correctOption: missing, accepted: enAnswers(x.word), ...(level < 8 ? { options: shuffle([missing, ...similar(missing, choices, 3)]) } : {}), requireRead: true, translateAfter: level >= 8 };
    }
    if (kind === "build") return { ...a, tokens: shuffle(x.word.en.replace(/[.!?,]/g, "").split(/\s+/)), requireRead: true };
    if (kind === "reply") return { ...a, audio: x.word.en, prompt: "Ouve e responde em inglês." };
    if (kind === "interview" && level === 1) return interview(a, Math.floor(i / 5), false);
    if (kind === "interview") return { ...a, prompt: `Say in English: ${ptOf(x.word, locale)}` };
    if (kind !== "choose") return a;
    return {
      ...a,
      options: shuffle([
        x.word.en,
        ...similar(
          x.word.en,
          pool
            .filter((y) => !ptAnswers(y.word).some((p) => ptAnswers(x.word).includes(p)))
            .map((y) => y.word.en),
          3,
        ),
      ]),
      correctOption: x.word.en,
      requireRead: true,
    };
  });
}
export function examActivities(level: number, phase: 1 | 2 | 3, locale: Locale): Activity[] {
  const pool = bank(level);
  if (!pool.length) return [];
  const previous = level > 1 ? shuffle(bank(level - 1)) : [];
  const singles = pool.filter(x => x.word.en.trim().split(/\s+/).length === 1);
  const animals = level === 7 ? shuffle(singles.filter(x => /^(Dog|Cat)$/i.test(x.word.en))) : [];
  const words = [...animals.slice(0, 1), ...shuffle(singles.filter(x => !animals.slice(0, 1).includes(x)))];
  const sentences = pool.filter((x) => x.word.en.split(/\s+/).length > 2);
  const phrasePool = (sentences.length ? sentences : pool).filter(
    (x) => phase !== 2 || level !== 1 || classOneEnglishRecorded(x.word.en),
  );
  const topicIds = [...new Set(phrasePool.flatMap((x) => x.topics))];
  const source = topicIds.flatMap((id) =>
    shuffle(phrasePool.filter((x) => x.topics.includes(id))).slice(0, 2),
  );
  const englishTokens = pool.flatMap((x) => x.word.en.replace(/[.!?,]/g, "").split(/\s+/));
  return Array.from({ length: 20 }, (_, i) => {
    const id = topicIds[i % topicIds.length];
    const subset = source.filter((x) => x.topics.includes(id ?? ""));
    const singleAt = [4, 9, 14, 15].indexOf(i);
    const x = i >= 16 && previous.length ? previous[(i - 16) % previous.length] : singleAt >= 0 && words.length && !(level === 1 && phase === 3) ? words[singleAt % words.length] : subset[Math.floor(i / topicIds.length) % subset.length] ?? source[i % source.length];
    if (!x) throw new Error("Conteúdo vazio");
    const phaseThreeKinds: ActivityKind[] = [
      ...Array<ActivityKind>(4).fill("flash"),
      ...Array<ActivityKind>(4).fill("conversation"),
      ...Array<ActivityKind>(2).fill("flash"),
      ...Array<ActivityKind>(4).fill("conversation"),
      ...Array<ActivityKind>(2).fill("flash"),
      ...Array<ActivityKind>(4).fill("conversation"),
    ];
    const kind: ActivityKind =
      phase === 1
        ? i % 2
          ? "gap"
          : "build"
        : phase === 2
          ? i % 2
            ? "listen-choice"
            : "reply"
          : (phaseThreeKinds[i] ?? "flash");
    let a = oral(x.word, x.topics, kind, locale, i);
    if (x.word.en.trim().split(/\s+/).length === 1 && phase !== 2 && !(level === 1 && phase === 3)) return { ...a, kind: "translate", target: "en", prompt: ptOf(x.word, locale), accepted: enAnswers(x.word) };
    if (phase === 1 && i % 10 === 1) {
      const text = CLASS_TEXTS[level];
      const question = i >= 10 ? CLASS_READING_FOLLOWUPS[level] ?? text : text;
      if (text && question) return { ...a, kind: "choose", passage: text.text, prompt: question.question, options: shuffle([question.answer, ...question.distractors]), correctOption: question.answer, accepted: [question.answer] };
    }
    if (kind === "build") {
      const tokens = x.word.en.replace(/[.!?,]/g, "").split(/\s+/);
      return {
        ...a,
        tokens: shuffle([
          ...tokens,
          ...similar(
            "",
            englishTokens.filter((t) => !tokens.includes(t)),
            2,
          ),
        ]),
      };
    }
    if (kind === "gap") {
      const tokens = x.word.en.split(/\s+/),
        at = tokens.length > 2 ? 1 : 0,
        missing = tokens[at] ?? "";
      return {
        ...a,
        gap: tokens.map((t, j) => (j === at ? "____" : t)).join(" "),
        correctOption: missing,
        ...(level < 8 ? { options: shuffle([missing, ...similar(missing, englishTokens, 3)]) } : {}),
      };
    }
    if (kind === "reply" && level === 1) return interview(a, Math.floor(i / 2), true);
    if (kind === "reply")
      return { ...a, audio: x.word.en, prompt: "Responde em inglês.", accepted: enAnswers(x.word) };
    if (kind === "listen-choice")
      return {
        ...a,
        audio: x.word.en,
        audioParts: [x.word.en],
        topics: x.topics,
        prompt: "Escolhe a interpretação correta e lê a frase em inglês.",
        correctOption: ptOf(x.word, locale),
        options: shuffle([
          ptOf(x.word, locale),
          ...similar(
            ptOf(x.word, locale),
            pool.map((y) => ptOf(y.word, locale)),
            2,
          ),
        ]),
      };
    if (kind === "flash") {
      const y = source.find((y) => y.topics.includes(topicIds[(i + 3) % topicIds.length] ?? ""));
      if (!y) return a;
      const word: Word = {
        id: `mixed-${i}`,
        en: `${x.word.en}. ${y.word.en}`,
        pt: `${ptOf(x.word, locale)}. ${ptOf(y.word, locale)}`,
        altEn: enAnswers(x.word).flatMap((e) => enAnswers(y.word).map((f) => `${e}. ${f}`)),
        alt: ptAnswers(x.word).flatMap((e) => ptAnswers(y.word).map((f) => `${e}. ${f}`)),
      };
      a = oral(word, [...x.topics, ...y.topics], kind, locale, i);
      return a;
    }
    if (kind === "conversation" && level === 1) {
      const turn = i < 8 ? (i - 4) % 4 : i < 14 ? (i - 10) % 4 : (i - 16) % 4;
      const pair = interviewPairs[turn];
      if (!pair) return a;
      return { ...interview(a, turn, true), kind: "conversation", prompt: pair.pt };
    }
    return { ...a, prompt: "Diz em inglês o que ouviste.", audio: x.word.en };
  });
}
