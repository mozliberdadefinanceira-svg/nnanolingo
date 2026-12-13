import { DEFENSE_CHARACTER_CLIPS } from "./defense-character-clips";
import { LEVELS } from "./content";
import { CLASS_ONE_COMBOS } from "./class-one-experience";
export type DefenseTurn = {
  stage: "welcome" | "basic" | "duel" | "create" | "interpreter";
  prompt: string;
  target: "en" | "pt";
  scored: boolean;
  seconds: number;
  expected: string;
  character?: "João" | "Maria";
  characterAudio?: { url: string; duration: number };
};
const turn = (
  stage: DefenseTurn["stage"],
  prompt: string,
  target: "en" | "pt",
  expected = "",
  scored = true,
  seconds = 12,
): DefenseTurn => ({ stage, prompt, target, expected, scored, seconds });
export function defenseCurriculum() {
  return { topics: LEVELS.find((l) => l.n === 1)?.topics ?? [], combos: CLASS_ONE_COMBOS };
}
export function defensePlan(): DefenseTurn[] {
  return [
    turn("welcome", "Olá! Bem-vindo à tua defesa. Como te chamas?", "pt", "", false, 30),
    turn("welcome", "Agora vamos para a nossa defesa. Estás preparado?", "pt", "sim", false, 30),
    turn("basic", "Hello! How are you?", "en", "I'm good, and you? / I'm fine, and you?"),
    turn("basic", "I'm good too. What is your name?", "en", "My name is + nome"),
    turn("basic", "Nice to meet you. Where do you live?", "en", "I live in + lugar"),
    turn("basic", "Thank you!", "en", "You're welcome"),
    turn("basic", "See you later!", "en", "Goodbye / See you later"),
    ...["Bom dia! Como está?", "Não entendo. Pode repetir?", "Ele tem um telefone."].flatMap(
      (p, i) => [
        turn(
          "duel",
          `Duelo, rodada ${i + 1}. Eu digo em português e tu dizes em inglês: ${p}`,
          "en",
          ["Good morning! How are you?", "I don't understand. Can you repeat?", "He has a phone"][
            i
          ] ?? "",
        ),
        turn(
          "duel",
          "Agora é a tua vez! Diz uma frase em inglês; eu vou traduzi-la para português.",
          "en",
          "uma expressão inglesa válida do conteúdo",
        ),
      ],
    ),
    ...Array.from({ length: 3 }, (_, i) => [
      turn(
        "create",
        i === 0
          ? "Vamos criar três frases. Uma frase pode ser uma ideia completa ou uma expressão, como Good morning! Por exemplo: I have a car. Agora cria a tua primeira frase."
          : `Cria a tua ${i === 1 ? "segunda" : "terceira"} frase em inglês.`,
        "en",
        "uma frase válida",
      ),
      turn(
        "create",
        "Faz uma pergunta curta, natural, sobre a frase que o aluno acabou de criar. Usa só o conteúdo ensinado para pontuar; não pontues vocabulário extra.",
        "en",
        "resposta coerente com a frase anterior",
      ),
    ]).flat(),
    {
      ...turn(
        "interpreter",
        "Agora és o intérprete: João só fala inglês e Maria só fala português. Traduz o que cada um diz. João: Hello! My name is João.",
        "pt",
        "Olá! O meu nome é João.",
      ),
      character: "João" as const,
    },
    {
      ...turn(
        "interpreter",
        "Maria: Prazer em conhecê-lo. Eu moro em Maputo.",
        "en",
        "Nice to meet you. I live in Maputo.",
      ),
      character: "Maria" as const,
    },
    {
      ...turn(
        "interpreter",
        "João: This is a phone. I have a car.",
        "pt",
        "Isto é um telefone. Eu tenho um carro.",
      ),
      character: "João" as const,
    },
    {
      ...turn(
        "interpreter",
        "Maria: Não entendo. Pode repetir? Ajuda-me, por favor.",
        "en",
        "I don't understand. Can you repeat? Help me, please.",
        true,
        18,
      ),
      character: "Maria" as const,
    },
    {
      ...turn(
        "interpreter",
        "João: Good morning! My name is João. I live in Maputo. This is a phone.",
        "pt",
        "Bom dia! O meu nome é João. Eu moro em Maputo. Isto é um telefone.",
        true,
        24,
      ),
      character: "João" as const,
    },
  ].map((t, i) => {
    const characterAudio = DEFENSE_CHARACTER_CLIPS[i - 19];
    return characterAudio ? { ...t, characterAudio } : t;
  });
}
