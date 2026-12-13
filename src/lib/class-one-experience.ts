import type { GreetingCombo } from "./greetings-lesson";

/** The approved Cumprimentos classroom model, extended only to the remaining Class 1 themes. */
export const CLASS_ONE_OPENING_FIRST =
  "Bem-vindo a mais uma aula. Eu sou a tua professora e vou explicar tudo com calma. Primeiro ouves e prestas atenção. Depois praticas comigo e, no fim, fazes uma pequena provinha sem ajuda.";
export const CLASS_ONE_OPENING_BACK =
  "Bem-vindo de volta. Vou ser a tua professora nesta aula. Primeiro ouves a explicação completa. Depois praticas cada expressão comigo e, no fim, fazes uma pequena provinha sem ajuda.";

/** Only themes with every Sulafat clip enter the strict recorded-only scope; incomplete themes keep their safe legacy audio. */
export const SULAFAT_READY_TOPICS = new Set(["1.1","1.2","1.3","1.4","1.5","1.6","1.7","1.8","1.9","1.10"]);
export const hasCompleteClassOneSulafat = (topicId: string) => SULAFAT_READY_TOPICS.has(topicId);

/** Automatic practice never tells the learner to tap a microphone that opens on its own. */
export const CLASS_ONE_AUTO_PRACTICE_PROMPT = "Escuta e repete depois de mim. O microfone abre automaticamente.";

/** Quiz introduction for the audio-only quiz of Sulafat-ready themes. */
export const CLASS_ONE_AUDIO_QUIZ_START =
  "Chegou a provinha. Precisas de acertar pelo menos oitenta e cinco por cento para abrir o próximo tema. Se houver erros de temas anteriores, também aparecem aqui e têm de ficar todos certos. Agora é só áudio: não vou mostrar a expressão, a tradução nem opções. Quando ouvires inglês, diz o significado em português. Quando ouvires português, responde em inglês.";

/** Later-day review follows the same unaided, audio-only rules as the approved quiz. */
export const CLASS_ONE_AUDIO_REVIEW_START =
  "Revisão rápida, sem ajuda e só com áudio. São poucas perguntas para veres o que ainda lembras. Quando ouvires inglês, diz o significado em português. Quando ouvires português, responde em inglês.";

/** Pronunciation coaching is reserved for expressions that genuinely challenge a beginner. */
export const CLASS_ONE_HARD_WORDS = new Set([
  "g1-bye",
  "g1-seeyoulater",
  "g1-yourname",
  "g1-wherelive",
  "g1-nicetomeet",
  "g1-maybe",
  "g1-ofcourse",
  "g1-thankyou",
  "g1-welcome",
  "g1-excuseme",
  "g1-dontunderstand",
  "g1-repeat",
  "g1-he",
  "g1-she",
  "g1-youare",
  "g1-hehas",
  "g1-phone",
  "g1-water",
  "g1-table",
  "article-a",
  "g1-this",
  "g1-that",
]);

const combo = (
  id: string,
  sourceId: string,
  en: string,
  pt: string,
  direction: "en-pt" | "pt-en",
  acceptedPt: string[] = [pt],
  acceptedEn: string[] = [en],
): GreetingCombo => ({ id, sourceId, en, pt, direction, acceptedPt, acceptedEn });

/** Everyday combinations built only from expressions already taught in Class 1. */
export const CLASS_ONE_COMBOS: Record<string, GreetingCombo[]> = {
  "1.2": [
    combo("combo-evening-how", "g1-goodnight", "Good evening! How are you?", "Boa noite! Como está?", "en-pt", ["Boa noite! Como está?", "Boa noite! Como estás?", "Boa noite! Como vai você?"]),
    combo("combo-good-later", "g1-seeyoulater", "I'm good too. See you later", "Também estou bem. Até mais tarde", "pt-en", ["Também estou bem. Até mais tarde", "Também estou bem. Até logo"], ["I'm good too. See you later", "I am good too. See you later"]),
  ],
  "1.3": [
    combo("combo-name-and-you", "g1-andyou", "My name is Ana, and you?", "O meu nome é Ana, e você?", "en-pt", ["O meu nome é Ana, e você?", "Meu nome é Ana, e você?", "O meu nome é Ana, e tu?"], ["My name is Ana, and you?"]),
    combo("combo-live-nice", "g1-nicetomeet", "I live in Maputo. Nice to meet you", "Moro em Maputo. Prazer em conhecê-lo", "pt-en", ["Moro em Maputo. Prazer em conhecê-lo", "Eu moro em Maputo. Prazer em conhecê-lo"], ["I live in Maputo. Nice to meet you"]),
  ],
  "1.4": [
    combo("combo-yes-course", "g1-ofcourse", "Yes, of course", "Sim, claro que sim", "en-pt"),
    combo("combo-okay-later", "g1-okay", "Okay, see you later", "Está bem, até mais tarde", "pt-en", ["Está bem, até mais tarde", "Tá bom, até mais tarde", "Ok, até mais tarde"], ["Okay, see you later", "OK, see you later"]),
  ],
  "1.5": [
    combo("combo-thanks-later", "g1-thankyou", "Thank you, see you later", "Obrigado, até mais tarde", "en-pt", ["Obrigado, até mais tarde", "Obrigada, até mais tarde"], ["Thank you, see you later", "Thanks, see you later"]),
    combo("combo-excuse-help", "g1-excuseme", "Excuse me, help me, please", "Com licença, ajuda-me, por favor", "pt-en", ["Com licença, ajuda-me, por favor", "Com licença, me ajuda, por favor"], ["Excuse me, help me, please", "Excuse me. Help me, please"]),
  ],
  "1.6": [
    combo("combo-understand-repeat", "g1-repeat", "I don't understand. Can you repeat?", "Não entendo. Pode repetir?", "en-pt", ["Não entendo. Pode repetir?", "Não entendo. Podes repetir?", "Não percebo. Pode repetir?"], ["I don't understand. Can you repeat?", "I do not understand. Can you repeat?"]),
    combo("combo-dont-know-help", "g1-dontknow", "I don't know. Help me, please", "Não sei. Ajuda-me, por favor", "pt-en", ["Não sei. Ajuda-me, por favor", "Não sei. Me ajuda, por favor"], ["I don't know. Help me, please", "I do not know. Help me, please"]),
  ],
  "1.7": [
    combo("combo-she-ana", "g1-she", "She is Ana", "Ela é a Ana", "en-pt"),
    combo("combo-he-rui", "g1-he", "He is Rui", "Ele é o Rui", "pt-en"),
  ],
  "1.8": [
    combo("combo-am-and-you", "g1-iam", "I am Ana, and you?", "Eu sou a Ana, e você?", "en-pt", ["Eu sou a Ana, e você?", "Eu sou a Ana, e tu?"], ["I am Ana, and you?", "I'm Ana, and you?"]),
    combo("combo-he-has-phone", "g1-hehas", "He has a phone", "Ele tem um telefone", "pt-en", ["Ele tem um telefone", "Ele tem um telemóvel", "Ele tem um celular"], ["He has a phone", "He has a cellphone", "He has a cell phone"]),
  ],
  "1.9": [
    combo("combo-car-please", "g1-car", "A car, please", "Um carro, por favor", "en-pt"),
    combo("combo-water-please", "g1-water", "Water, please", "Água, por favor", "pt-en"),
  ],
  "1.10": [
    combo("combo-this-phone", "g1-this", "This is a phone", "Isto é um telefone", "en-pt", ["Isto é um telefone", "Isto é um telemóvel", "Isso é um celular", "Este é um telefone"]),
    combo("combo-that-car", "g1-that", "That is a car", "Aquilo é um carro", "pt-en", ["Aquilo é um carro", "Aquele é um carro"], ["That is a car", "That's a car"]),
  ],
};
