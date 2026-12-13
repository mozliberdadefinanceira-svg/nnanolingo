import type { ClassSpec, LessonSpec } from "../lessons/spec";

export type PassageWord = { en: string; pt: string; icon: string };
// Frequent, concrete American-English vocabulary only. Selection never creates example text.
const groups: [string, [string, string][]][] = [
  ["💧", [["water", "Água"]]],
  ["🍽️", [["food", "Comida"], ["rice", "Arroz"], ["bread", "Pão"], ["fish", "Peixe"], ["meat", "Carne"], ["chicken", "Galinha, frango"], ["milk", "Leite"], ["tea", "Chá"], ["coffee", "Café"], ["sugar", "Açúcar"], ["salt", "Sal"], ["juice", "Sumo (MZ), suco (BR)"], ["fruit", "Fruta"], ["apple", "Maçã"], ["eggs", "Ovos"], ["dinner", "Jantar"], ["lunch", "Almoço"], ["breakfast", "Pequeno-almoço (MZ), café da manhã (BR)"]]],
  ["🏠", [["home", "Casa, lar"], ["house", "Casa"], ["houses", "Casas"], ["room", "Quarto, divisão"], ["door", "Porta"], ["window", "Janela"], ["table", "Mesa"], ["chair", "Cadeira"], ["kitchen", "Cozinha"]]],
  ["🎒", [["book", "Livro"], ["books", "Livros"], ["school", "Escola"], ["teacher", "Professor, professora"], ["students", "Alunos, estudantes"], ["English", "Inglês"], ["Portuguese", "Português"], ["class", "Aula"], ["letter", "Carta"], ["test", "Teste"], ["question", "Pergunta"]]],
  ["📱", [["phone", "Telefone"], ["computer", "Computador"], ["television", "Televisão"], ["music", "Música"], ["movie", "Filme"], ["email", "E-mail"], ["message", "Mensagem"], ["news", "Notícias"], ["internet", "Internet"]]],
  ["👥", [["friend", "Amigo, amiga"], ["friends", "Amigos"], ["family", "Família"], ["mother", "Mãe"], ["father", "Pai"], ["sister", "Irmã"], ["brother", "Irmão"], ["children", "Crianças, filhos"], ["people", "Pessoas"], ["doctor", "Médico, médica"], ["neighbor", "Vizinho, vizinha"]]],
  ["🏙️", [["city", "Cidade"], ["street", "Rua"], ["store", "Loja"], ["market", "Mercado"], ["bank", "Banco"], ["hospital", "Hospital"], ["pharmacy", "Farmácia"], ["office", "Escritório"], ["restaurant", "Restaurante"], ["hotel", "Hotel"], ["park", "Parque"], ["beach", "Praia"]]],
  ["🧳", [["bus", "Machimbombo (MZ), ônibus (BR)"], ["train", "Comboio (MZ), trem (BR)"], ["car", "Carro"], ["ticket", "Bilhete (MZ), passagem (BR)"], ["airport", "Aeroporto"], ["flight", "Voo"], ["trip", "Viagem"], ["vacation", "Férias"], ["road", "Estrada"]]],
  ["📅", [["day", "Dia"], ["week", "Semana"], ["month", "Mês"], ["year", "Ano"], ["years", "Anos"], ["weekend", "Fim de semana"], ["morning", "Manhã"], ["night", "Noite"], ["today", "Hoje"], ["tomorrow", "Amanhã"], ["yesterday", "Ontem"]]],
  ["💼", [["job", "Emprego"], ["money", "Dinheiro"], ["meeting", "Reunião"], ["team", "Equipa (MZ), equipe (BR)"], ["report", "Relatório"], ["project", "Projeto"], ["company", "Empresa"], ["customer", "Cliente"], ["problem", "Problema"], ["help", "Ajuda"], ["time", "Tempo, hora"]]],
  ["🌳", [["dog", "Cão (MZ), cachorro (BR)"], ["cat", "Gato"], ["rain", "Chuva"], ["weather", "Tempo, clima"], ["garden", "Jardim"], ["tree", "Árvore"], ["flowers", "Flores"]]],
];
export const PASSAGE_CATALOG: PassageWord[] = groups.flatMap(([icon, words]) => words.map(([en, pt]) => ({ en, pt, icon })));
export const passageKey = (en: string) => en.trim().toLowerCase();
export const passageId = (en: string) => `passage-${passageKey(en).replace(/[^a-z0-9]+/g, "-")}`;
export const tokens = (text: string): string[] => text.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*/g) ?? [];
export const containsPassage = (text: string, en: string) => tokens(text).includes(passageKey(en));
export const passageHelp = (classNumber: number): "translation" | "image" | "context" => classNumber <= 4 ? "translation" : classNumber <= 8 ? "image" : "context";
export const passageExamples = (lesson: LessonSpec): string[] => [...new Set([
  ...lesson.items.flatMap((item) => item.ex ? [item.ex[0]] : []),
  ...lesson.combos.map(([en]) => en), ...lesson.talk.map(([en]) => en),
])];

/** Only extras in already-authored examples; never a token taught as this lesson's main content. */
export function withPassageWords(spec: ClassSpec): ClassSpec {
  if (spec.n < 4 || spec.n > 12) return spec;
  return { ...spec, lessons: spec.lessons.map((lesson) => {
    const primary = new Set(lesson.items.flatMap((item) => tokens(item.en)));
    const examples = passageExamples(lesson);
    const encountered = new Set(examples.flatMap(tokens));
    const selected = PASSAGE_CATALOG.filter((word) => encountered.has(passageKey(word.en)) && !primary.has(passageKey(word.en)))
      .slice(0, spec.n <= 7 ? 3 : 5);
    return { ...lesson, passage: selected.map(({ en, pt }) => [en, pt] as [string, string]) };
  }) };
}
