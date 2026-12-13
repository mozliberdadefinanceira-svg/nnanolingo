/** Class 1, Theme 1 (Cumprimentos): short practical teacher script, spoken by one voice (Sulafat). */
export const GREETINGS_TOPIC = "1.1";
export const isGreetingsTopic = (topicId: string) => topicId === GREETINGS_TOPIC;

type Line = { pt?: string; en?: string; after?: string };
/** Each word: Portuguese lead-in, the English expression on its own, then a short practical note. */
export const GREETINGS_TEACHING: Record<string, Line> = {
  "g1-hello": { pt: "A primeira coisa que vamos aprender é...", en: "Hello.", after: "Hello... é usado para dizer olá. É um cumprimento normal... para qualquer pessoa." },
  "g1-hi": { pt: "Temos também o...", en: "Hi.", after: "O Hi também é usado para cumprimentar... só que é mais informal que o Hello." },
  "g1-howareyou": { pt: "Para perguntar como a pessoa está... dizemos...", en: "How are you?", after: "Significa... como está?" },
  "g1-imgoodandyou": { pt: "Para responder que estás bem... e devolver a pergunta...", en: "I'm good, and you?", after: "Quer dizer... estou bem, e você?" },
  "g1-imgoodtoo": { pt: "Se tu também estás bem... respondes...", en: "I'm good too.", after: "Também estou bem. A palavra... too... quer dizer... também." },
  "g1-goodmorning": { pt: "De manhã... dizemos...", en: "Good morning.", after: "Bom dia." },
  "g1-goodafternoon": { pt: "À tarde...", en: "Good afternoon.", after: "Good afternoon... é usado para cumprimentar à tarde. Repara na palavra... afternoon... é ela que indica a tarde." },
  "g1-goodevening": { pt: "À noite, quando chegas...", en: "Good evening.", after: "Boa noite. Serve para cumprimentar ao chegar... não para te despedires." },
};

/** Pronunciation help only where a beginner actually struggles. */
export const GREETINGS_PRONUNCIATION: Record<string, string> = {
  "g1-howareyou": "Atenção à pronúncia. How e are juntam-se... háu-âr. E o you fica leve no fim.",
  "g1-goodafternoon": "Atenção à pronúncia de... afternoon. A força fica no fim... NÚN. E o r é suave.",
  "g1-goodevening": "Atenção à pronúncia de... evening. O i do início é longo... e o fim acaba em ng, sem um g separado.",
};
export const GREETINGS_REPEAT = "Agora repete... com calma.";
export const GREETINGS_INTRO = "Vais aprender a cumprimentar... perguntar como a pessoa está... e responder.";
export const GREETINGS_CONVERSATION_START = "Agora... uma pequena conversa.";

/** Cumprimentos keeps its approved first-lesson wording; later Class 1 themes use the generic female-teacher opening. */
export const GREETINGS_OPENING_FIRST = "Bem-vindo à tua primeira aula. Eu sou a tua professora e vou explicar tudo com calma. Primeiro ouves e prestas atenção. Depois praticas comigo e, no fim, fazes uma pequena provinha sem ajuda.";
export const GREETINGS_OPENING_BACK = "Bem-vindo de volta. Vou ser a tua professora nesta aula. Primeiro ouves a explicação completa. Depois praticas cada expressão comigo e, no fim, fazes uma pequena provinha sem ajuda.";

/** Spoken once at the start of each direction, never repeated for every item. */
export const GREETINGS_EXERCISE_EN_PT = "Agora vamos treinar sem a tradução. Ouve a expressão em inglês e diz em português o que significa. As que errares voltam até acertares.";
export const GREETINGS_EXERCISE_PT_EN = "Agora vamos fazer o contrário. Lê a expressão em português e diz em inglês. Se te esqueceres, podes ver e ouvir a resposta. As que errares voltam até acertares.";

export type GreetingCombo = {
  id: string;
  sourceId: string;
  en: string;
  pt: string;
  direction: "en-pt" | "pt-en";
  acceptedEn: string[];
  acceptedPt: string[];
};
/** Everyday combinations requested for the unaided quiz; no vocabulary beyond the approved examples. */
export const GREETINGS_COMBOS: GreetingCombo[] = [
  { id: "combo-hello-how", sourceId: "g1-howareyou", en: "Hello, how are you?", pt: "Olá, como está?", direction: "en-pt", acceptedEn: ["Hello, how are you?"], acceptedPt: ["Olá, como está?", "Olá, como estás?", "Oi, como está?", "Oi, como estás?"] },
  { id: "combo-hi-morning", sourceId: "g1-goodmorning", en: "Hi, good morning", pt: "Oi, bom dia", direction: "en-pt", acceptedEn: ["Hi, good morning"], acceptedPt: ["Oi, bom dia", "Olá, bom dia"] },
  { id: "combo-oi-como", sourceId: "g1-howareyou", en: "Hi, how are you?", pt: "Oi, como está?", direction: "pt-en", acceptedEn: ["Hi, how are you?", "Hello, how are you?"], acceptedPt: ["Oi, como está?", "Oi, como estás?"] },
  { id: "combo-bem-obrigado", sourceId: "g1-imgoodtoo", en: "I'm good, thank you", pt: "Estou bem, obrigado", direction: "pt-en", acceptedEn: ["I'm good, thank you", "I am good, thank you", "I'm good, thanks", "I am good, thanks"], acceptedPt: ["Estou bem, obrigado", "Estou bem, obrigada"] },
];

/** A miss moves behind the next item instead of blocking the whole exercise on one expression. */
export function greetingsRetryQueue<T>(queue: T[], index: number): T[] {
  const item = queue[index];
  if (!item || queue.length < 2) return [...queue];
  const output = [...queue];
  output.splice(index, 1);
  output.splice(Math.min(output.length, index + 1), 0, item);
  return output;
}
