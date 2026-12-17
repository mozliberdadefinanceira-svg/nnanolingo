import { enAnswers, LEVELS, ptAnswers, ptOf, type Locale, type Topic, type Word } from "./content";
import { matchKind, normalize, speechLang, type SpokenPart } from "./speech";
import { CLASS_ONE_COACHING, classOneRepeatSeconds } from "./class-one-coaching";
import { GREETINGS_COMBOS, GREETINGS_CONVERSATION_START, GREETINGS_INTRO, GREETINGS_OPENING_BACK, GREETINGS_OPENING_FIRST, GREETINGS_PRONUNCIATION, GREETINGS_REPEAT, GREETINGS_TEACHING, isGreetingsTopic } from "./greetings-lesson";
import { containsPassage, passageHelp } from "./passage/catalog";
import { isNewCurriculumTopic, newLesson } from "./lessons";
import type { GreetingCombo } from "./greetings-lesson";
import { CLASS_ONE_COMBOS, CLASS_ONE_HARD_WORDS, CLASS_ONE_OPENING_BACK, CLASS_ONE_OPENING_FIRST, hasCompleteClassOneSulafat } from "./class-one-experience";
import { isFoundationTopic } from "./foundation-lessons";
import { pronunciationGuide } from "./pronunciation";

export type Scene = { icons: string[]; near?: boolean };
export type WordTeaching = {
  usage: string;
  exampleEn: string;
  examplePt: string;
  comparison: string;
  scene: Scene;
};
export type ConversationLine = { en: string; pt: string; why: string };
export type QuizQuestion = {
  id: string;
  sourceId: string;
  kind: "scene" | "meaning" | "translate";
  answer: string;
  accepted: string[];
  scene?: Scene;
  english?: string;
  /** Class 1: audible source expression, never its written translation. */
  prompt?: string;
  promptLang?: "en" | "pt";
  /** An earlier theme's miss that must now be answered correctly; it never counts toward the 85%. */
  carry?: boolean;
  /** A mixing question repeated only to separate retries; it is not scored. */
  filler?: boolean;
};
export type TeacherBlock = {
  id: string;
  sourceId: string;
  title: string;
  scene: Scene;
  parts: SpokenPart[];
  example?: { en: string; pt: string };
  repeat?: { expression: string; translation: string; reading: string; seconds: number };
};

type TopicTeaching = {
  intro: string;
  words: Record<string, WordTeaching>;
  conversation: ConversationLine[];
  quiz: QuizQuestion[];
};

const scene = (...icons: string[]): Scene => ({ icons });
const near = (...icons: string[]): Scene => ({ icons, near: true });
const far = (...icons: string[]): Scene => ({ icons, near: false });
const d = (
  usage: string,
  exampleEn: string,
  examplePt: string,
  comparison: string,
  visual: Scene,
): WordTeaching => ({ usage, exampleEn, examplePt, comparison, scene: visual });
const line = (en: string, pt: string, why: string): ConversationLine => ({ en, pt, why });
const picture = (
  id: string,
  sourceId: string,
  answer: string,
  visual: Scene,
  accepted: string[] = [answer],
): QuizQuestion => ({ id, sourceId, kind: "scene", answer, accepted, scene: visual });
const meaning = (id: string, word: Word): QuizQuestion => ({
  id,
  sourceId: word.id,
  kind: "meaning",
  answer: word.pt,
  accepted: ptAnswers(word),
  english: word.en,
});

const W = (topicId: string, wordId: string) => {
  const word = LEVELS[0]?.topics
    .find((topic) => topic.id === topicId)
    ?.words.find((item) => item.id === wordId);
  if (!word) throw new Error(`Missing class-one word ${wordId}`);
  return word;
};

const DEFINITIONS: Record<string, TopicTeaching> = {
  "1.1": {
    intro:
      "Vais aprender a cumprimentar em qualquer hora do dia, perguntar como a pessoa está e responder com naturalidade.",
    words: {
      "g1-hello": d(
        "Usa Hello para cumprimentar uma pessoa em qualquer hora. É uma escolha cuidada, boa com um professor, um cliente ou alguém que acabaste de conhecer.",
        "Hello! How are you?",
        "Olá! Como está?",
        "Hello não depende do relógio. Já Good morning só é usado de manhã.",
        scene("👋", "🧑‍🏫"),
      ),
      "g1-hi": d(
        "Hi também é um cumprimento para qualquer hora, mas soa mais descontraído. Usa-o com um amigo, um colega próximo ou família.",
        "Hi! I'm good, and you?",
        "Oi! Estou bem, e você?",
        "Hi e Hello têm quase o mesmo uso. A diferença é o tom: Hi é mais informal; Hello é mais cuidado.",
        scene("👋", "🧑‍🤝‍🧑"),
      ),
      "g1-howareyou": d(
        "Depois de Hello ou Hi, pergunta How are you? para saber como a outra pessoa está. É uma pergunta sobre o estado dela, não sobre o nome.",
        "Hello! How are you?",
        "Olá! Como está?",
        "How are you abre espaço para a resposta I'm good. Não se responde com o nome nem com um cumprimento.",
        scene("👋", "💬", "🙂"),
      ),
      "g1-imgoodandyou": d(
        "I'm good, and you? responde que estás bem e devolve a pergunta. Assim a conversa continua e mostras interesse pela outra pessoa.",
        "I'm good, and you?",
        "Estou bem, e você?",
        "I'm good responde. And you pergunta à outra pessoa. Juntas, as duas partes mantêm a conversa equilibrada.",
        scene("🙂", "💬", "🙋"),
      ),
      "g1-imgoodtoo": d(
        "I'm good too significa que tu também estás bem. Usa-o depois de a outra pessoa dizer que está bem.",
        "I'm good too",
        "Também estou bem",
        "Too é a ideia de também. I'm good, and you devolve uma pergunta; I'm good too apenas responde que estás igualmente bem.",
        scene("🙂", "🙂"),
      ),
      "g1-goodmorning": d(
        "Good morning é o cumprimento usado de manhã, até ao meio-dia. Pode ser usado com amigos e também em situações formais.",
        "Good morning! How are you?",
        "Bom dia! Como está?",
        "Good morning marca a manhã. Hello serve para qualquer hora, mas não mostra a parte do dia.",
        scene("🌅", "👋"),
      ),
      "g1-goodafternoon": d(
        "Good afternoon é usado para cumprimentar durante a tarde, depois do meio-dia e antes da noite.",
        "Good afternoon!",
        "Boa tarde!",
        "De manhã dizes Good morning. Quando a tarde começa, mudas apenas a palavra morning para afternoon.",
        scene("☀️", "👋"),
      ),
      "g1-goodevening": d(
        "Good evening é o boa noite de quem chega ou cumprimenta alguém à noite. Não é a despedida antes de dormir.",
        "Good evening! How are you?",
        "Boa noite! Como está?",
        "À noite, Good evening recebe e Good night despede. Um abre a conversa; o outro fecha.",
        scene("🌙", "🚪", "👋"),
      ),
    },
    conversation: [
      line(
        "Good morning!",
        "Bom dia!",
        "A primeira pessoa cumprimenta de acordo com a hora: é de manhã.",
      ),
      line(
        "Good morning! How are you?",
        "Bom dia! Como está?",
        "A segunda devolve o cumprimento e pergunta como a outra está.",
      ),
      line(
        "I'm good, and you?",
        "Estou bem, e você?",
        "Agora responde e devolve a pergunta para manter a conversa.",
      ),
      line(
        "I'm good too.",
        "Também estou bem.",
        "Too mostra que a segunda pessoa também está bem.",
      ),
    ],
    quiz: [
      picture("morning-meeting", "g1-goodmorning", "Good morning", scene("🌅", "🧑‍🤝‍🧑")),
      picture("afternoon-meeting", "g1-goodafternoon", "Good afternoon", scene("☀️", "🧑‍🤝‍🧑")),
      picture("evening-arrival", "g1-goodevening", "Good evening", scene("🌙", "🚪", "🧑‍🤝‍🧑")),
      picture("friend-hello", "g1-hi", "Hi", scene("🧑‍🤝‍🧑", "👋", "😄"), ["Hi", "Hello"]),
      meaning("meaning-how-are-you", W("1.1", "g1-howareyou")),
    ],
  },
  "1.2": {
    intro:
      "Vais aprender a terminar uma conversa, dizer que voltas a ver a pessoa e distinguir o boa noite de chegada do boa noite de despedida.",
    words: {
      "g1-bye": d(
        "Goodbye fecha uma conversa. Pode significar tchau ou adeus, numa despedida informal ou mais cuidada.",
        "Goodbye! See you later",
        "Tchau! Até mais tarde",
        "Hello abre o contacto; Goodbye termina. Não usas Goodbye quando chegas.",
        scene("👋", "🚶", "🚪"),
      ),
      "g1-seeyoulater": d(
        "See you later serve quando esperas voltar a ver a pessoa mais tarde. Pode ser no mesmo dia ou noutra ocasião próxima.",
        "Goodbye! See you later",
        "Tchau! Até mais tarde",
        "Goodbye apenas despede. See you later acrescenta a ideia de um novo encontro.",
        scene("👋", "🕒", "🤝"),
      ),
      "g1-goodnight": d(
        "Good night é usado ao despedir-te à noite ou antes de dormir. Não é o cumprimento de quando chegas.",
        "Good night! See you later",
        "Boa noite! Até mais tarde",
        "Good evening recebe alguém à noite. Good night despede ou prepara o descanso.",
        scene("🌙", "🛏️", "👋"),
      ),
    },
    conversation: [
      line("Good evening!", "Boa noite!", "A pessoa acabou de chegar, por isso usa Good evening."),
      line(
        "Hi! How are you?",
        "Oi! Como está?",
        "O amigo responde com um cumprimento descontraído.",
      ),
      line(
        "I'm good. Good night!",
        "Estou bem. Boa noite!",
        "A conversa termina à noite; agora Good night é a forma certa.",
      ),
      line(
        "Goodbye! See you later",
        "Tchau! Até mais tarde",
        "A despedida termina com a expectativa de voltarem a encontrar-se.",
      ),
    ],
    quiz: [
      picture("leaving", "g1-bye", "Goodbye", scene("🚪", "🚶", "👋"), ["Goodbye", "Bye"]),
      picture("later", "g1-seeyoulater", "See you later", scene("👋", "🕒", "📅")),
      picture("sleep", "g1-goodnight", "Good night", scene("🌙", "🛏️", "😴")),
      meaning("meaning-goodbye", W("1.2", "g1-bye")),
      meaning("meaning-good-night", W("1.2", "g1-goodnight")),
    ],
  },
  "1.3": {
    intro:
      "Vais aprender a dizer o teu nome, perguntar o nome e a cidade da outra pessoa, e responder quando fores apresentado.",
    words: {
      "g1-myname": d(
        "My name is apresenta o teu nome. Logo depois desta expressão, dizes como te chamas.",
        "My name is Ana",
        "O meu nome é Ana",
        "My name is fala de ti. What is your name pergunta o nome da outra pessoa.",
        scene("🙋", "🪪"),
      ),
      "g1-yourname": d(
        "What is your name? pergunta o nome da pessoa com quem estás a falar. A resposta começa naturalmente com My name is.",
        "What is your name?",
        "Qual é o teu nome?",
        "How are you pergunta como a pessoa está. What is your name pergunta quem ela é.",
        scene("💬", "🪪", "❓"),
      ),
      "g1-andyou": d(
        "And you? devolve à outra pessoa a pergunta que acabaste de responder. Pode falar do nome, da cidade ou de como estás.",
        "My name is Ana, and you?",
        "O meu nome é Ana, e você?",
        "And you é curto porque repete a pergunta anterior sem a dizer toda outra vez.",
        scene("↩️", "💬", "🙋"),
      ),
      "g1-wherelive": d(
        "Where do you live? pergunta o lugar onde a pessoa mora. Podes responder com uma cidade ou um país.",
        "Where do you live?",
        "Onde mora?",
        "What is your name pergunta a identidade. Where do you live pergunta o lugar de residência.",
        scene("🗺️", "🏠", "❓"),
      ),
      "g1-ilivein": d(
        "I live in apresenta o lugar onde moras. Depois acrescentas a cidade, como Maputo, ou o país.",
        "I live in Maputo",
        "Moro em Maputo",
        "I live in responde sobre ti. Where do you live pergunta sobre a outra pessoa.",
        scene("📍", "🏠"),
      ),
      "g1-nicetomeet": d(
        "Nice to meet you mostra agrado por conhecer a pessoa. Usa-o depois das apresentações, quando os nomes já foram ditos.",
        "Nice to meet you",
        "Prazer em conhecê-lo",
        "Não é um cumprimento de qualquer encontro: é uma frase especial para uma nova apresentação.",
        scene("🤝", "😊"),
      ),
    },
    conversation: [
      line(
        "Hello! My name is Ana, and you?",
        "Olá! O meu nome é Ana, e você?",
        "Ana apresenta-se e usa And you para perguntar o nome sem repetir toda a pergunta.",
      ),
      line(
        "My name is Rui. Nice to meet you",
        "O meu nome é Rui. Prazer em conhecê-lo",
        "Rui dá o nome e mostra agrado pela nova apresentação.",
      ),
      line(
        "Where do you live?",
        "Onde mora?",
        "A conversa continua com uma pergunta sobre a cidade.",
      ),
      line("I live in Maputo", "Moro em Maputo", "A resposta junta I live in ao nome da cidade."),
    ],
    quiz: [
      picture("name-ana", "g1-myname", "My name is Ana", scene("🙋‍♀️", "🪪", "🅰️"), [
        "My name is Ana",
        "I'm Ana",
      ]),
      picture("city-maputo", "g1-ilivein", "I live in Maputo", scene("📍", "🏙️", "🏠")),
      picture("introduction", "g1-nicetomeet", "Nice to meet you", scene("🤝", "😊")),
      meaning("meaning-your-name", W("1.3", "g1-yourname")),
      meaning("meaning-where-live", W("1.3", "g1-wherelive")),
    ],
  },
  "1.4": {
    intro:
      "Vais aprender cinco respostas curtas para aceitar, recusar, mostrar dúvida ou concordar com segurança.",
    words: {
      "g1-yes": d(
        "Yes confirma ou aceita. É a resposta direta quando a tua resposta é sim.",
        "Yes",
        "Sim",
        "Yes confirma; No recusa. Maybe fica entre os dois porque ainda não há certeza.",
        scene("✅", "🙂"),
      ),
      "g1-no": d(
        "No nega ou recusa de forma direta. Usa-o quando a resposta é não.",
        "No",
        "Não",
        "No é o oposto de Yes. Se ainda não sabes, a resposta adequada é Maybe.",
        scene("❌", "🙅"),
      ),
      "g1-maybe": d(
        "Maybe mostra possibilidade, mas não confirma. Usa-o quando ainda tens dúvida ou precisas de decidir.",
        "Maybe",
        "Talvez",
        "Maybe não é Yes nem No: deixa a decisão em aberto.",
        scene("🤔", "❓"),
      ),
      "g1-okay": d(
        "Okay mostra que entendeste, aceitaste ou concordaste. Também pode significar está bem.",
        "Okay",
        "Está bem",
        "Okay é flexível: pode concordar com uma ideia ou confirmar que compreendeste uma orientação.",
        scene("👌", "🙂"),
      ),
      "g1-ofcourse": d(
        "Of course responde com uma concordância forte e natural, como claro que sim. Mostra mais segurança do que Maybe.",
        "Of course",
        "Claro que sim",
        "Yes apenas confirma. Of course confirma com entusiasmo e segurança.",
        scene("💯", "👍"),
      ),
    },
    conversation: [
      line(
        "Can you repeat?",
        "Pode repetir?",
        "Uma pessoa pede repetição usando uma expressão que será aprofundada no tema seis.",
      ),
      line("Of course", "Claro que sim", "A resposta aceita o pedido com segurança."),
      line(
        "Thank you",
        "Obrigado",
        "Agradece-se a ajuda; esta expressão será explicada no tema seguinte.",
      ),
      line("Okay", "Está bem", "Okay confirma que a pessoa entendeu e está pronta para continuar."),
    ],
    quiz: [
      picture("yes", "g1-yes", "Yes", scene("✅", "🙂")),
      picture("no", "g1-no", "No", scene("❌", "🙅")),
      picture("maybe", "g1-maybe", "Maybe", scene("🤔", "❓")),
      picture("okay", "g1-okay", "Okay", scene("👌", "🙂"), ["Okay", "OK"]),
      meaning("meaning-of-course", W("1.4", "g1-ofcourse")),
    ],
  },
  "1.5": {
    intro:
      "Vais aprender a agradecer, responder a um agradecimento, pedir com educação e usar duas formas de desculpa ou licença.",
    words: {
      "g1-thankyou": d(
        "Thank you agradece uma ajuda, um presente ou uma informação. Pode ser usado com qualquer pessoa.",
        "Thank you",
        "Obrigado, obrigada",
        "Thank you reconhece o que a outra pessoa fez. You're welcome vem depois, como resposta ao agradecimento.",
        scene("🎁", "🙏"),
      ),
      "g1-welcome": d(
        "You're welcome responde quando alguém diz Thank you. Mostra que a ajuda foi dada com agrado.",
        "You're welcome",
        "De nada",
        "Primeiro uma pessoa diz Thank you. Depois a outra responde You're welcome.",
        scene("🙏", "😊"),
      ),
      "g1-please": d(
        "Please deixa um pedido mais educado. Coloca-se junto do pedido, muitas vezes no fim da frase.",
        "Help me, please",
        "Ajuda-me, por favor",
        "Help me é um pedido direto. Help me, please transmite o mesmo pedido com mais cortesia.",
        scene("🙏", "💬"),
      ),
      "g1-sorry": d(
        "Sorry pede desculpa por um erro ou por um pequeno incomodo. Também pode mostrar que lamentas uma situação.",
        "Sorry",
        "Desculpa, desculpe",
        "Sorry assume um erro ou incomodo. Excuse me chama atenção ou pede passagem, sem precisar de um erro.",
        scene("🙇", "💛"),
      ),
      "g1-excuseme": d(
        "Excuse me serve para chamar a atenção com educação, pedir licença ou pedir passagem.",
        "Excuse me",
        "Com licença",
        "Excuse me abre um contacto ou pede espaço. Sorry pede desculpa por algo que aconteceu.",
        scene("🚪", "🙋", "👥"),
      ),
    },
    conversation: [
      line(
        "Excuse me",
        "Com licença",
        "A pessoa chama a atenção com educação antes de pedir ajuda.",
      ),
      line("Help me, please", "Ajuda-me, por favor", "Please torna o pedido mais cortês."),
      line("Thank you", "Obrigado", "Depois de receber ajuda, a pessoa agradece."),
      line("You're welcome", "De nada", "Esta é a resposta natural ao agradecimento."),
    ],
    quiz: [
      picture("thanks", "g1-thankyou", "Thank you", scene("🎁", "🙏")),
      picture("welcome", "g1-welcome", "You're welcome", scene("🙏", "😊", "↩️")),
      picture("please", "g1-please", "Help me, please", scene("🙏", "🆘"), ["Help me please"]),
      meaning("meaning-sorry", W("1.5", "g1-sorry")),
      meaning("meaning-excuse", W("1.5", "g1-excuseme")),
    ],
  },
  "1.6": {
    intro:
      "Vais aprender a continuar uma conversa mesmo quando não entendes, não sabes, precisas de repetição ou precisas de ajuda.",
    words: {
      "g1-dontunderstand": d(
        "I don't understand explica que a mensagem não ficou clara para ti. É útil antes de pedir repetição.",
        "I don't understand. Can you repeat?",
        "Não entendo. Pode repetir?",
        "I don't know fala de uma informação que não sabes. I don't understand fala de uma mensagem que não ficou compreendida.",
        scene("💬", "❓", "😕"),
      ),
      "g1-repeat": d(
        "Can you repeat? pede à pessoa para dizer outra vez. Junta Please quando quiseres deixar o pedido ainda mais cortês.",
        "Can you repeat?",
        "Pode repetir?",
        "Não precisas de fingir que entendeste: esta pergunta pede a mesma mensagem outra vez.",
        scene("🔁", "💬"),
      ),
      "g1-dontknow": d(
        "I don't know responde que não tens aquela informação. Não significa que deixaste de entender as palavras.",
        "I don't know",
        "Não sei",
        "Se a pergunta é sobre um facto que desconheces, usa I don't know. Se a frase não ficou clara, usa I don't understand.",
        scene("🤷", "❓"),
      ),
      "g1-helpme": d(
        "Help me, please pede ajuda com cortesia. Please completa o pedido e deixa-o mais amigável.",
        "Help me, please",
        "Ajuda-me, por favor",
        "Can you repeat pede outra repetição. Help me, please pode pedir qualquer tipo de ajuda.",
        scene("🆘", "🙏"),
      ),
      "g1-iknow": d(
        "I know confirma que tens aquela informação ou que já conheces o assunto.",
        "I know",
        "Eu sei",
        "I know é o contrário de I don't know: um mostra conhecimento, o outro mostra falta dele.",
        scene("🧠", "✅"),
      ),
      "g1-iunderstand": d(
        "I understand confirma que a mensagem ficou clara. Pode ser usado depois de uma explicação.",
        "I understand",
        "Eu entendo",
        "I understand é o contrário de I don't understand: agora a explicação faz sentido para ti.",
        scene("💡", "✅"),
      ),
    },
    conversation: [
      line(
        "I don't understand. Can you repeat?",
        "Não entendo. Pode repetir?",
        "Primeiro explicas a dificuldade; depois pedes a repetição.",
      ),
      line("Of course", "Claro que sim", "A outra pessoa aceita repetir com segurança."),
      line(
        "I understand. Thank you",
        "Eu entendo. Obrigado",
        "Agora confirmas que entendeste e agradeces.",
      ),
      line(
        "You're welcome",
        "De nada",
        "A conversa termina com a resposta educada ao agradecimento.",
      ),
    ],
    quiz: [
      picture("repeat", "g1-repeat", "Can you repeat?", scene("🔁", "💬")),
      picture("help", "g1-helpme", "Help me, please", scene("🆘", "🙏"), ["Help me please"]),
      picture("understand", "g1-iunderstand", "I understand", scene("💡", "✅")),
      meaning("meaning-not-understand", W("1.6", "g1-dontunderstand")),
      meaning("meaning-not-know", W("1.6", "g1-dontknow")),
    ],
  },
  "1.7": {
    intro:
      "Vais aprender os pronomes de uma só pessoa ou coisa: eu, tu ou você, ele, ela e it para objeto ou animal.",
    words: {
      "g1-i": d(
        "I significa eu. Usa-o quando falas sobre ti próprio, como em I am ou I have.",
        "I am Ana",
        "Eu sou a Ana",
        "I é quem fala. You é a pessoa com quem falas.",
        scene("🙋", "👈"),
      ),
      "g1-you": d(
        "You significa tu ou você quando falas com uma pessoa. Nesta classe fica apenas no singular.",
        "You are Ana",
        "Tu és a Ana",
        "I fala de mim. You aponta para a pessoa que está a ouvir.",
        scene("👉", "🧑"),
      ),
      "g1-he": d(
        "He significa ele e substitui o nome de um homem ou rapaz numa conversa.",
        "He is Rui",
        "Ele é o Rui",
        "He fala de um homem. She fala de uma mulher. It fala de um objeto ou animal.",
        scene("🧔", "👈"),
      ),
      "g1-she": d(
        "She significa ela e substitui o nome de uma mulher ou rapariga.",
        "She is Ana",
        "Ela é a Ana",
        "She e He referem-se a pessoas. A escolha depende de quem estás a mencionar.",
        scene("👩", "👈"),
      ),
      "g1-it": d(
        "It substitui um objeto ou animal. Pode corresponder a isto, ele ou ela em português, mas não é usado para pessoas.",
        "It is a phone",
        "Isto é um telefone",
        "He e She são para pessoas. Para um telefone, carro ou animal, usa It.",
        scene("📱", "👈"),
      ),
    },
    conversation: [
      line(
        "My name is Ana",
        "O meu nome é Ana",
        "Ana começa com o nome, como aprendeste no tema três.",
      ),
      line("She is Ana", "Ela é a Ana", "Ao falar sobre Ana, She evita repetir o nome."),
      line("He is Rui", "Ele é o Rui", "He apresenta Rui como a pessoa de quem estamos a falar."),
      line(
        "It is a phone",
        "Isto é um telefone",
        "It aponta para o objeto; a expressão com a será explicada no tema Objetos.",
      ),
    ],
    quiz: [
      picture("i", "g1-i", "I", scene("🙋", "👈")),
      picture("you", "g1-you", "You", scene("👉", "🧑")),
      picture("he", "g1-he", "He", scene("🧔", "👈")),
      picture("she", "g1-she", "She", scene("👩", "👈")),
      meaning("meaning-it", W("1.7", "g1-it")),
    ],
  },
  "1.8": {
    intro:
      "Vais aprender a dizer eu sou ou estou, tu és ou estás, ele ou ela é ou está, e a usar have e has para ter.",
    words: {
      "g1-iam": d(
        "I am junta I ao verbo am. Pode significar eu sou ou eu estou, conforme a situação.",
        "I am Ana",
        "Eu sou a Ana",
        "Com I, a forma é am. Não usas is nem are depois de I.",
        scene("🙋", "➕", "✅"),
      ),
      "g1-youare": d(
        "You are junta you ao verbo are. Pode significar tu és ou estás e você é ou está, sempre com uma pessoa.",
        "You are Rui",
        "Tu és o Rui",
        "Com You, a forma é are. I am e You are mudam porque o pronome mudou.",
        scene("👉", "➕", "✅"),
      ),
      "g1-heis": d(
        "Com He, She ou It, usa is. A forma is pode significar é ou está para a pessoa ou coisa de quem falas.",
        "She is Ana",
        "Ela é a Ana",
        "I am, You are, He, She ou It is: repara como o verbo acompanha cada pronome.",
        scene("👩", "➕", "✅"),
      ),
      "g1-ihave": d(
        "I have significa eu tenho. Usa have com I para falar de algo que tens.",
        "I have a phone",
        "Eu tenho um telefone",
        "I am fala de quem és ou como estás. I have fala do que tens.",
        scene("🙋", "📱"),
      ),
      "g1-youhave": d(
        "You have significa tu tens ou você tem. You também usa have, assim como I.",
        "You have a phone",
        "Tu tens um telefone",
        "I have e You have mantêm have. A mudança para has acontece com He, She e It.",
        scene("👉", "📱"),
      ),
      "g1-hehas": d(
        "Com He, She ou It, have muda para has. He has, She has e It has significam ele, ela ou aquilo tem.",
        "He has a phone",
        "Ele tem um telefone",
        "I e You usam have. He, She e It usam has. Esta é a diferença principal deste tema.",
        scene("🧔", "📱"),
      ),
    },
    conversation: [
      line("I am Ana", "Eu sou a Ana", "I pede am para apresentar quem és."),
      line("You are Rui", "Tu és o Rui", "You pede are ao falar com a outra pessoa."),
      line("I have a phone", "Eu tenho um telefone", "I mantém have para dizer o que tens."),
      line("He has a phone", "Ele tem um telefone", "Com He, have muda para has."),
    ],
    quiz: [
      picture("i-have", "g1-ihave", "I have a phone", scene("🙋", "📱")),
      picture("you-have", "g1-youhave", "You have a phone", scene("👉", "📱")),
      picture("he-has", "g1-hehas", "He has a phone", scene("🧔", "📱")),
      meaning("meaning-i-am", W("1.8", "g1-iam")),
      meaning("meaning-you-are", W("1.8", "g1-youare")),
    ],
  },
  "1.9": {
    intro:
      "Vais aprender cinco objetos e também o artigo a, que representa um ou uma antes de uma coisa que se pode contar.",
    words: {
      "g1-phone": d(
        "Phone significa telefone ou telemóvel. Para falar de um aparelho, podes dizer a phone.",
        "A phone",
        "Um telefone",
        "Phone é o nome do objeto. A phone acrescenta a ideia de um aparelho, sem especificar qual.",
        scene("📱"),
      ),
      "g1-water": d(
        "Water significa água. Normalmente não dizemos a water quando falamos da água em geral, porque não contamos water como um objeto isolado.",
        "Water",
        "Água",
        "Dizemos a phone porque contamos aparelhos. Dizemos apenas water para falar da substância, sem a.",
        scene("💧"),
      ),
      "g1-car": d(
        "Car significa carro. Como podes contar um carro, usas a car para falar de um carro não especificado.",
        "A car",
        "Um carro",
        "Car comporta-se como phone: os dois são coisas que se podem contar e aceitam o artigo a.",
        scene("🚗"),
      ),
      "g1-bed": d(
        "Bed significa cama. Para indicar uma cama, diz a bed.",
        "A bed",
        "Uma cama",
        "Em português dizes uma cama; em inglês usas o mesmo a, sem mudar para outra forma por causa do género.",
        scene("🛏️"),
      ),
      "g1-table": d(
        "Table significa mesa. Para indicar uma mesa, diz a table.",
        "A table",
        "Uma mesa",
        "A não muda entre a phone, a car, a bed ou a table. O artigo inglês não marca masculino ou feminino.",
        scene("🪑", "▰"),
      ),
    },
    conversation: [
      line(
        "This is a phone",
        "Isto é um telefone",
        "A apresenta um objeto que se pode contar; This indica que está perto, como veremos no próximo tema.",
      ),
      line(
        "This is a table",
        "Isto é uma mesa",
        "O artigo continua a, embora mesa seja feminino em português.",
      ),
      line("That is a car", "Aquilo é um carro", "Car também é contável, por isso aceita a."),
      line("Water", "Água", "Para falar da água em geral, não acrescentamos a."),
    ],
    quiz: [
      picture("a-phone", "g1-phone", "A phone", scene("📱", "1️⃣")),
      picture("a-car", "g1-car", "A car", scene("🚗", "1️⃣")),
      picture("a-bed", "g1-bed", "A bed", scene("🛏️", "1️⃣")),
      picture("water", "g1-water", "Water", scene("💧")),
      meaning("meaning-table", W("1.9", "g1-table")),
    ],
  },
  "1.10": {
    intro:
      "Vais aprender a apontar para uma coisa perto com This e para uma coisa longe com That, juntando objetos que já conheces.",
    words: {
      "g1-this": d(
        "This aponta para algo perto de ti. Pode significar isto, este ou esta; em inglês, a forma não muda com o género.",
        "This is a phone",
        "Isto é um telefone",
        "This é proximidade: consegues segurar ou tocar na coisa. Para algo longe, a escolha é That.",
        near("🤏", "📱"),
      ),
      "g1-that": d(
        "That aponta para algo longe de ti. Pode significar aquilo, aquele ou aquela, sempre com a mesma forma inglesa.",
        "That is a car",
        "Aquilo é um carro",
        "This aproxima e That afasta. O objeto pode ser o mesmo; o que muda é a distância entre ele e ti.",
        far("🙋", "⋯", "🚗"),
      ),
    },
    conversation: [
      line(
        "This is a phone",
        "Isto é um telefone",
        "O telefone está na tua mão, por isso This mostra que está perto.",
      ),
      line(
        "That is a car",
        "Aquilo é um carro",
        "O carro está à distância, por isso That é a escolha certa.",
      ),
      line(
        "This is a table",
        "Isto é uma mesa",
        "Juntamos This, is e a table para apresentar uma mesa próxima.",
      ),
      line(
        "That is a bed",
        "Aquilo é uma cama",
        "A mesma regra funciona com outro objeto já aprendido, agora longe.",
      ),
    ],
    quiz: [
      picture("this-phone", "g1-this", "This is a phone", near("🤏", "📱")),
      picture("that-car", "g1-that", "That is a car", far("🙋", "⋯", "🚗")),
      picture("this-table", "g1-this", "This is a table", near("🤏", "🪑", "▰")),
      picture("that-phone", "g1-that", "That is a phone", far("🙋", "⋯", "📱")),
      meaning("meaning-that", W("1.10", "g1-that")),
    ],
  },
};

export const CLASS_ONE_GENERIC = {
  openingFirst:
    "Bem-vindo à tua primeira aula. Eu sou o teu professor e vou explicar tudo com calma. Primeiro ouves e prestas atenção. Depois praticas comigo e, no fim, fazes uma pequena provinha sem ajuda.",
  openingBack:
    "Bem-vindo de volta. Vou ser o teu professor nesta aula. Primeiro ouves a explicação completa. Depois praticas cada expressão comigo e, no fim, fazes uma pequena provinha sem ajuda.",
  teachingStart:
    "Agora presta apenas atenção. Não precisas de falar ainda. Vou explicar cada expressão, mostrar quando usar, comparar e dar exemplos de conversa.",
  practiceStart:
    "Agora vamos praticar uma expressão de cada vez. Ouve primeiro. A tradução fica visível para saberes o que estás a dizer. Quando estiveres pronto, toca no microfone e repete em inglês.",
  practicePrompt: "Ouve com atenção. Depois toca no microfone e diz em inglês.",
  quizStart:
    "Chegou a provinha. Precisas de acertar pelo menos oitenta e cinco por cento para abrir o próximo tema. Se houver erros de temas anteriores, também aparecem aqui e têm de ficar todos certos. Nas imagens, não vou dizer a resposta e não há opções nem tradução. Olha para a cena e diz a expressão em inglês. Noutras perguntas, ouves inglês e dizes o significado em português.",
  scenePrompt: "Olha para a imagem. Sem ajuda, toca no microfone e diz em inglês o que vês.",
  meaningPrompt: "Ouve em inglês e diz o significado em português.",
  correct: "Muito bem. Resposta correta.",
  wrongPractice: "Vamos tentar outra vez com calma. Ouve a explicação e repete só esta expressão.",
  wrongQuiz: "Ainda não. Não vou mostrar a resposta agora. No fim, revemos apenas o que precisas.",
  failed:
    "Ainda não abriste o próximo tema. Vamos voltar só àquilo que errou. Eu explico de outra forma, tu praticas e depois tentas a provinha outra vez.",
  passed:
    "Passaste a provinha. O próximo tema está aberto. Noutro dia terás uma revisão rápida para confirmar que ainda te lembras.",
  articleTitle: "A pequena palavra a: um ou uma",
  article:
    "A significa um ou uma antes de uma coisa singular que se pode contar. Dizemos a phone, a car, a bed e a table. O artigo não muda com o género: tanto faz ser um telefone ou uma mesa, sempre usamos a. Não usamos a para falar de water em geral, porque água é uma substância, não um objeto que estamos a contar. Repara: a phone, um telefone; a table, uma mesa; mas apenas water, água.",
  reviewStart:
    "Revisão rápida, sem ajuda. São poucas perguntas para veres o que ainda lembras. Nas imagens, responde em inglês. Quando ouvires inglês, diz o significado em português.",
} as const;

const topic = (topicId: string) => LEVELS.flatMap((level) => level.topics).find((item) => item.id === topicId);
export const isClassOneTopic = (topicId: string) => /^1\.(?:[1-9]|10)$/.test(topicId);
/** Class 1 and every curriculum v6 lesson (Classes 2–12) use the same guided classroom. */
export const isGuidedTopic = (topicId: string) => isClassOneTopic(topicId) || isNewCurriculumTopic(topicId);
/** The approved classroom flow: Sulafat-ready Class 1 themes and all curriculum v6 lessons. */
export const usesApprovedFlow = (topicId: string) => hasCompleteClassOneSulafat(topicId) || isNewCurriculumTopic(topicId);
export const guidedClassNumber = (topicId: string) => Number(topicId.split(".")[0]) || 1;

const newDefinitions = new Map<string, TopicTeaching>();
function definitionOf(topicId: string): TopicTeaching | undefined {
  const own = DEFINITIONS[topicId];
  if (own) return own;
  const cached = newDefinitions.get(topicId);
  if (cached) return cached;
  const found = newLesson(topicId);
  const current = topic(topicId);
  if (!found || !current) return undefined;
  const words: Record<string, WordTeaching> = {};
  found.spec.items.forEach((item, index) => {
    const id = current.words[index]?.id;
    if (id) words[id] = d(item.use, item.ex?.[0] ?? item.en, item.ex?.[1] ?? item.pt, "", scene(...item.icons));
  });
  const built: TopicTeaching = {
    intro: found.spec.intro,
    words,
    conversation: found.spec.talk.map(([en, pt]) => line(en, pt, "")),
    quiz: [],
  };
  newDefinitions.set(topicId, built);
  return built;
}

/** Everyday combinations of a theme: Class 1 curated lists, or the lesson spec for Classes 2–12. */
export function guidedCombos(topicId: string): GreetingCombo[] {
  if (isGreetingsTopic(topicId)) return GREETINGS_COMBOS;
  const own = CLASS_ONE_COMBOS[topicId];
  if (own) return own;
  const found = newLesson(topicId);
  const current = topic(topicId);
  if (!found || !current) return [];
  return found.spec.combos.map(([en, pt, direction, acceptedPt, acceptedEn], index) => {
    const lower = en.toLowerCase();
    const source = current.words.find((word) => lower.includes(word.en.toLowerCase())) ?? current.words[index % current.words.length];
    return {
      id: `combo-${topicId}-${index}`,
      sourceId: source?.id ?? topicId,
      en,
      pt,
      direction,
      acceptedPt: acceptedPt ?? [pt],
      acceptedEn: acceptedEn ?? [en],
    };
  });
}

export function classOneOpeningParts(
  topicId: string,
  locale: Locale,
  returning: boolean,
): SpokenPart[] {
  const current = topic(topicId);
  const definition = definitionOf(topicId);
  if (!current || !definition) return [];
  const lang = speechLang("pt", locale);
  return [
    { text: !usesApprovedFlow(topicId)
      ? returning ? CLASS_ONE_GENERIC.openingBack : CLASS_ONE_GENERIC.openingFirst
      : isGreetingsTopic(topicId)
        ? returning ? GREETINGS_OPENING_BACK : GREETINGS_OPENING_FIRST
        : returning ? CLASS_ONE_OPENING_BACK : CLASS_ONE_OPENING_FIRST, lang },
    {
      text: `${current.id.split(".")[1] === "1" ? "Tema 1" : `Tema ${current.id.split(".")[1]}`}. ${current.title}. ${isGreetingsTopic(topicId) ? GREETINGS_INTRO : definition.intro}`,
      lang,
    },
  ];
}

export function classOneTeacherBlock(
  topicId: string,
  word: Word,
  locale: Locale,
  recovery = false,
): TeacherBlock {
  const definition = definitionOf(topicId)?.words[word.id];
  if (!definition) throw new Error(`Missing teacher script for ${word.id}`);
  const lang = speechLang("pt", locale);
  const pt = ptOf(word, locale);
  if (!usesApprovedFlow(topicId)) return {
    id: `${recovery ? "recovery" : "teach"}-${word.id}`,
    sourceId: word.id,
    title: recovery ? `Vamos entender ${word.en} de outra forma` : word.en,
    scene: definition.scene,
    example: { en: definition.exampleEn, pt: definition.examplePt },
    parts: [
      ...(recovery ? [{ text: "Vamos olhar para esta expressão de outra forma, com uma cena e uma comparação.", lang }] : []),
      { text: word.en, lang: "en-US", translation: pt },
      { text: `${word.en} significa ${pt}. ${definition.usage}`, lang },
      { text: `Vê esta cena: ${definition.examplePt}`, lang },
      { text: definition.exampleEn, lang: "en-US", translation: definition.examplePt },
      { text: `Repara na diferença. ${definition.comparison}`, lang },
      { text: `Então, quando usares esta expressão, lembra-te desta cena. ${word.en} significa ${pt}.`, lang },
    ],
  };
  const short = (isGreetingsTopic(topicId) ? GREETINGS_TEACHING[word.id] : undefined) ?? {
    pt: "Vamos ouvir a próxima expressão...",
    after: `${word.en} significa ${pt}. ${definition.usage}`,
  };
  // Classes 2–12 also hear the lesson example, so each structure is seen inside a real sentence.
  const example: SpokenPart[] = isNewCurriculumTopic(topicId) && definition.exampleEn !== word.en
    ? [{ text: "Por exemplo...", lang }, { text: definition.exampleEn, lang: "en-US", translation: definition.examplePt }, { text: definition.examplePt, lang }]
    : [];
  const extraCombo = isFoundationTopic(topicId)
    ? guidedCombos(topicId).find((combo) => combo.sourceId === word.id && combo.en !== definition.exampleEn)
    : undefined;
  const secondExample: SpokenPart[] = extraCombo
    ? [{ text: "Por exemplo...", lang }, { text: extraCombo.en, lang: "en-US", translation: extraCombo.pt }, { text: extraCombo.pt, lang }]
    : [];
  return {
    id: `${recovery ? "recovery" : "teach"}-${word.id}`,
    sourceId: word.id,
    title: recovery ? `Vamos entender ${word.en} de outra forma` : word.en,
    scene: definition.scene,
    example: { en: definition.exampleEn, pt: definition.examplePt },
    parts: [
      ...(short.pt ? [{ text: short.pt, lang }] : []),
      { text: word.en, lang: "en-US", translation: pt },
      ...(short.after ? [{ text: short.after, lang }] : []),
      ...example,
      ...secondExample,
    ],
  };
}

/** Short Portuguese review used after a guided-practice miss, without reintroducing long memory blocks. */
export function classOneShortTeaching(topicId: string, wordId: string, locale: Locale): string | undefined {
  const current = topic(topicId);
  const word = current?.words.find((item) => item.id === wordId);
  const definition = definitionOf(topicId)?.words[wordId];
  if (!word || !definition) return undefined;
  return isGreetingsTopic(topicId)
    ? GREETINGS_TEACHING[wordId]?.after
    : `${word.en} significa ${ptOf(word, locale)}. ${definition.usage}`;
}

export function classOneArticleBlock(locale: Locale): TeacherBlock {
  const lang = speechLang("pt", locale);
  return {
    id: "teach-article-a",
    sourceId: "g1-phone",
    title: CLASS_ONE_GENERIC.articleTitle,
    scene: scene("1️⃣", "📱", "💧"),
    example: { en: "A phone. A table. Water.", pt: "Um telefone. Uma mesa. Água." },
    parts: [
      { text: CLASS_ONE_GENERIC.article, lang },
      { text: "A phone. A table. Water.", lang: "en-US", translation: "Um telefone. Uma mesa. Água." },
      {
        text: "A acompanha phone e table porque são coisas contáveis. Water aparece sem a porque estamos a falar da água em geral.",
        lang,
      },
    ],
  };
}

export function classOneConversationBlock(topicId: string, locale: Locale): TeacherBlock {
  const current = topic(topicId);
  const definition = definitionOf(topicId);
  const lang = speechLang("pt", locale);
  const sulafat = usesApprovedFlow(topicId);
  const parts: SpokenPart[] = [{
    text: sulafat ? GREETINGS_CONVERSATION_START : "Agora vamos ver tudo numa pequena conversa. Ouve cada fala e entende por que foi usada.",
    lang,
  }];
  for (const [index, item] of (definition?.conversation ?? []).entries()) {
    parts.push(
      { text: item.en, lang: "en-US", translation: item.pt, speaker: index % 2 ? "student" : "teacher" },
      { text: sulafat ? item.pt : `${item.pt}. ${item.why}`, lang },
    );
  }
  if (!sulafat) parts.push({
    text: "Repara como cada resposta depende do que a outra pessoa disse. É assim que usamos as expressões numa conversa real.",
    lang,
  });
  return {
    id: `conversation-${topicId}`,
    sourceId: current?.words.at(-1)?.id ?? topicId,
    title: "Conversa da aula",
    scene: scene("🧑", "💬", "🧑"),
    parts,
  };
}

export function classOneBlocks(
  topicId: string,
  locale: Locale,
  wordIds?: string[],
): TeacherBlock[] {
  const current = topic(topicId);
  if (!current) return [];
  const selected = wordIds
    ? current.words.filter((word) => wordIds.includes(word.id))
    : current.words;
  const blocks = selected.flatMap((word) => [
    classOneTeacherBlock(topicId, word, locale, !!wordIds),
    ...(isNewCurriculumTopic(topicId)
      ? guidedPronunciation(topicId, word, locale)
      : hasCompleteClassOneSulafat(topicId)
      ? classOnePronunciation(word.id, word.en, ptOf(word, locale), locale)
      : classOneCoachingBlocks(word.id, word.en, ptOf(word, locale), locale)),
  ]);
  if (topicId === "1.9" && (!wordIds || wordIds.some((id) => id !== "g1-water"))) {
    blocks.push(
      classOneArticleBlock(locale),
      ...(hasCompleteClassOneSulafat(topicId)
        ? classOnePronunciation("article-a", "A phone", "Um telefone", locale)
        : classOneCoachingBlocks("article-a", "A phone", "Um telefone", locale)),
    );
  }
  if (!wordIds) {
    const passage = passageBlock(topicId, locale);
    if (passage) blocks.push(passage);
    blocks.push(classOneConversationBlock(topicId, locale));
  }
  return blocks;
}

/** Classes 2–12: American pronunciation and spoken repetition for the items marked as difficult. */
function guidedPronunciation(topicId: string, word: Word, locale: Locale): TeacherBlock[] {
  const current = topic(topicId);
  const index = current?.words.findIndex((item) => item.id === word.id) ?? -1;
  const item = newLesson(topicId)?.spec.items[index];
  if (!item || (!isFoundationTopic(topicId) && !item.say)) return [];
  const note = item.say?.[0];
  const reading = item.say?.[1] ?? pronunciationGuide(item.en);
  const lang = speechLang("pt", locale);
  const translation = ptOf(word, locale);
  return [{
    id: `pronounce-${word.id}`, sourceId: word.id, title: word.en,
    scene: scene(...item.icons), example: { en: word.en, pt: translation },
    parts: [...(note ? [{ text: note, lang }] : []), { text: word.en, lang: "en-US", translation }, { text: GREETINGS_REPEAT, lang }],
    repeat: { expression: word.en, translation, reading, seconds: classOneRepeatSeconds(word.en) },
  }];
}

/** Palavras de passagem: heard with their meaning, never assessed (curriculum v6 method). */
export function passageWords(topicId: string): [string, string][] {
  return newLesson(topicId)?.spec.passage ?? [];
}
function passageBlock(topicId: string, locale: Locale): TeacherBlock | undefined {
  const words = passageWords(topicId);
  if (!words.length) return undefined;
  const lang = speechLang("pt", locale);
  return {
    id: `passage-${topicId}`,
    sourceId: topic(topicId)?.words[0]?.id ?? topicId,
    title: "Palavras de passagem",
    scene: scene("📝", "👂"),
    parts: [
      { text: "Nos exemplos apareceram algumas palavras extra. Não contam para a provinha; vão voltar noutras aulas.", lang },
      ...(guidedClassNumber(topicId) >= 4 && guidedClassNumber(topicId) <= 12
        ? [{ text: passageHelp(guidedClassNumber(topicId)) === "context"
            ? "Lê o exemplo e tenta adivinhar a palavra sublinhada. Toca para confirmar o significado e ouvir inglês americano."
            : "Toca nas palavras sublinhadas para ouvir inglês americano e descobrir o significado.", lang }]
        : words.flatMap(([en, pt]): SpokenPart[] => [{ text: en, lang: "en-US", translation: pt }, { text: pt, lang }])),
    ],
  };
}

/** Class 1: no memory tricks; pronunciation practice only for expressions that challenge beginners. */
function classOnePronunciation(sourceId: string, expression: string, translation: string, locale: Locale): TeacherBlock[] {
  const note = GREETINGS_PRONUNCIATION[sourceId] ?? (CLASS_ONE_HARD_WORDS.has(sourceId) ? CLASS_ONE_COACHING[sourceId]?.pronunciation : undefined);
  const coaching = CLASS_ONE_COACHING[sourceId];
  if (!note || !coaching) return [];
  const lang = speechLang("pt", locale);
  return [{
    id: `pronounce-${sourceId}`, sourceId, title: expression,
    scene: scene(...coaching.icons), example: { en: expression, pt: translation },
    parts: [{ text: note, lang }, { text: expression, lang: "en-US", translation }, { text: GREETINGS_REPEAT, lang }],
    repeat: { expression, translation, reading: coaching.reading, seconds: classOneRepeatSeconds(expression) },
  }];
}

/** Keep the original explanation reusable in quizzes; expand the classroom with separate visual beats. */
export function classOneCoachingBlocks(sourceId: string, expression: string, translation: string, locale: Locale): TeacherBlock[] {
  const coaching = CLASS_ONE_COACHING[sourceId];
  if (!coaching) throw new Error(`Missing coaching for ${sourceId}`);
  const lang = speechLang("pt", locale);
  const visual: Scene = sourceId === "g1-this" ? near(...coaching.icons)
    : sourceId === "g1-that" ? far(...coaching.icons) : scene(...coaching.icons);
  return [
    {
      id: `memory-${sourceId}`, sourceId, title: `Uma pista para lembrar: ${sourceId === "article-a" ? "a" : expression}`,
      scene: visual,
      parts: [{ text: coaching.memory, lang }],
    },
    {
      id: `pronounce-${sourceId}`, sourceId, title: expression,
      scene: visual, example: { en: expression, pt: translation },
      parts: [
        { text: coaching.pronunciation, lang },
        { text: expression, lang: "en-US", translation },
        { text: "Agora repete em voz alta, com calma. Nesta parte não precisas de tocar no microfone.", lang },
      ],
      repeat: { expression, translation, reading: coaching.reading, seconds: classOneRepeatSeconds(expression) },
    },
  ];
}

/** Class 1: mixed translation directions plus everyday combinations from its own curriculum. */
function classOneAudioQuiz(current: Topic, locale: Locale): QuizQuestion[] {
  const words = current.words.map((word, index): QuizQuestion => {
    const direction = index % 2 === 0 ? "en-pt" : "pt-en";
    return {
      id: `translate-${direction}-${word.id}`,
      sourceId: word.id,
      kind: "translate",
      prompt: direction === "en-pt" ? word.en : ptOf(word, locale),
      promptLang: direction === "en-pt" ? "en" : "pt",
      english: word.en,
      answer: direction === "en-pt" ? ptOf(word, locale) : word.en,
      accepted: direction === "en-pt" ? ptAnswers(word) : enAnswers(word),
    };
  });
  const extras = passageWords(current.id);
  const scopedPassage = guidedClassNumber(current.id) >= 4 && guidedClassNumber(current.id) <= 12;
  const combos = guidedCombos(current.id)
    .filter((combo) => !scopedPassage || !extras.some(([en]) => containsPassage(combo.en, en)))
    .map((combo): QuizQuestion => ({
    id: combo.id,
    sourceId: combo.sourceId,
    kind: "translate",
    prompt: combo.direction === "en-pt" ? combo.en : combo.pt,
    promptLang: combo.direction === "en-pt" ? "en" : "pt",
    english: combo.en,
    answer: combo.direction === "en-pt" ? combo.pt : combo.en,
    accepted: combo.direction === "en-pt" ? combo.acceptedPt : combo.acceptedEn,
  }));
  return [...words, ...combos];
}

/** Every new expression of the theme is assessed at least once, so the 85% rule has enough questions. */
export function classOneQuiz(topicId: string, locale: Locale): QuizQuestion[] {
  const current = topic(topicId);
  if (!current) return [];
  if (usesApprovedFlow(topicId)) return classOneAudioQuiz(current, locale);
  const base = (DEFINITIONS[topicId]?.quiz ?? []).map((question) => {
    if (question.kind !== "meaning") return { ...question };
    const word = current.words.find((item) => item.id === question.sourceId);
    if (!word) return { ...question };
    return { ...question, answer: ptOf(word, locale), accepted: ptAnswers(word) };
  });
  const asked = new Set(base.filter((item) => item.kind === "meaning").map((item) => item.sourceId));
  const extra = current.words
    .filter((word) => !asked.has(word.id))
    .map((word) => ({ ...meaning(`meaning-${word.id}`, word), answer: ptOf(word, locale) }));
  const output: QuizQuestion[] = [];
  for (let i = 0; i < Math.max(base.length, extra.length); i++) {
    const a = base[i];
    const b = extra[i];
    if (a) output.push(a);
    if (b) output.push(b);
  }
  return output;
}

export function classOneConversation(topicId: string): ConversationLine[] {
  return DEFINITIONS[topicId]?.conversation ?? [];
}

export const CLASS_ONE_PASS_RATE = 0.85;
/** New theme content passes at 85%; earlier misses are handled separately and must reach 100%. */
export const classOneQuizRequired = (total: number) => Math.ceil(total * CLASS_ONE_PASS_RATE - 1e-9);
export const classOneQuizPassed = (correct: number, total: number) =>
  total > 0 && correct >= classOneQuizRequired(total);

/** Topic of a Class 1 word, so a carried miss can reuse its original scene and explanation. */
export const classOneWordTopic = (wordId: string) =>
  LEVELS.flatMap((level) => level.topics).filter((item) => isGuidedTopic(item.id)).find((item) => item.words.some((word) => word.id === wordId));

/** One unaided audio question per earlier miss, reusing the original theme's own expression. */
export function classOneCarryQuestions(wordIds: string[], locale: Locale): QuizQuestion[] {
  const output: QuizQuestion[] = [];
  for (const wordId of [...new Set(wordIds)]) {
    const owner = classOneWordTopic(wordId);
    if (!owner) continue;
    const quiz = classOneQuiz(owner.id, locale).filter((item) => item.sourceId === wordId);
    const question = quiz.find((item) => item.kind === "scene") ?? quiz[0];
    if (question) output.push({ ...question, id: `carry-${question.id}`, carry: true });
  }
  return output;
}

/** Earlier misses are spread among the new questions, never first and never side by side. */
export function classOneMixQueue(fresh: QuizQuestion[], carry: QuizQuestion[]): QuizQuestion[] {
  const output = [...fresh];
  carry.forEach((item, index) => output.splice(Math.min(output.length, 1 + index * 3), 0, item));
  return output;
}

/** A missed earlier item returns a few questions later, with another question between, until it is right. */
export function classOneRequeue(queue: QuizQuestion[], index: number, missed: QuizQuestion, attempt: number): QuizQuestion[] {
  const output = [...queue];
  const retry = { ...missed, id: `${missed.id}-again-${attempt}` };
  const at = Math.min(output.length, index + 3);
  const between = output.slice(index + 1, at).filter((item) => item.sourceId !== missed.sourceId);
  if (!between.length) {
    const mixer = queue.find((item) => !item.carry && !item.filler && item.sourceId !== missed.sourceId);
    if (mixer) output.splice(at, 0, { ...mixer, id: `${mixer.id}-mix-${attempt}`, filler: true });
  }
  output.splice(Math.min(output.length, at + (between.length ? 0 : 1)), 0, retry);
  return output;
}

/** Serious difficulty: missed twice in this quiz, or missed again after already being an earlier miss. */
export const classOneNeedsRefresher = (misses: number, carried: boolean) => misses >= (carried ? 1 : 2);

/** A countable-object prompt really assesses the taught article instead of silently ignoring it. */
export function classOneAnswerMatches(question: QuizQuestion, heard: string[]): boolean {
  if ((question.kind === "scene" || (question.kind === "translate" && question.promptLang === "pt")) && /^A\s/i.test(question.answer)) {
    const hasArticle = heard.some((answer) => /^(?:a|an)\s/i.test(normalize(answer)));
    if (!hasArticle) return false;
  }
  // A provinha distinguishes different answers: a merely similar phrase (for example Good night for Good morning) is not enough.
  return matchKind(heard, question.accepted) === "exact";
}

export function classOneRecoveryWords(topicId: string, questionIds: string[]): string[] {
  const ids = classOneQuiz(topicId, "mz")
    .filter((question) => questionIds.includes(question.id))
    .map((question) => question.sourceId);
  return [...new Set(ids)];
}

/** A short later-day review reuses known audio prompts, never new vocabulary or helped answer cards. */
export function classOneReviewQuestions(wordIds: string[], locale: Locale): QuizQuestion[] {
  const output: QuizQuestion[] = [];
  for (const wordId of wordIds) {
    for (const current of LEVELS.flatMap((level) => level.topics).filter((item) => isGuidedTopic(item.id))) {
      const question = classOneQuiz(current.id, locale).find((item) => item.sourceId === wordId);
      if (question) output.push({ ...question, id: `${current.id}-${question.id}` });
      else {
        const word = current.words.find((item) => item.id === wordId);
        if (word)
          output.push({
            id: `${current.id}-review-${wordId}`,
            sourceId: wordId,
            kind: "meaning",
            answer: ptOf(word, locale),
            accepted: ptAnswers(word),
            english: word.en,
          });
      }
      if (question || current.words.some((item) => item.id === wordId)) break;
    }
    if (output.length >= 5) break;
  }
  return output;
}

export function classOneTopics(): Topic[] {
  return LEVELS[0]?.topics ?? [];
}
