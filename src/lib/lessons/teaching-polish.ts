import type { ClassSpec, ItemSpec, LessonSpec } from './spec';
import { pronunciationGuide } from '../pronunciation';
type Pair = [string, string];
const verbExamples: Record<string, Pair> = {
  go: ['I go to school', 'Eu vou à escola'], eat: ['I eat rice', 'Eu como arroz'], drink: ['I drink water', 'Eu bebo água'], work: ['I work every day', 'Eu trabalho todos os dias'], study: ['I study English', 'Eu estudo inglês'], read: ['I read books', 'Eu leio livros'], write: ['I write in my notebook', 'Eu escrevo no meu caderno'], sleep: ['I sleep at home', 'Eu durmo em casa'], 'wake up': ['I wake up at seven', 'Eu acordo às sete'], speak: ['I speak English', 'Eu falo inglês'], cook: ['I cook at home', 'Eu cozinho em casa'], 'take a shower': ['I take a shower in the morning', 'Eu tomo banho de manhã'], play: ['I play with my friends', 'Eu brinco com os meus amigos'], watch: ['I watch television', 'Eu vejo televisão'], buy: ['I buy food', 'Eu compro comida'], pay: ['I pay at the store', 'Eu pago na loja'], come: ['I come home at seven', 'Eu venho para casa às sete'], listen: ['I listen to music', 'Eu ouço música'],
};
const connectorExamples: Record<string, Pair> = {
  to: ['I go to school', 'Eu vou à escola'], for: ['This book is for you', 'Este livro é para ti'], of: ['A cup of water', 'Uma chávena de água'], about: ['We talk about family', 'Nós falamos sobre família'], from: ['I am from Mozambique', 'Eu sou de Moçambique'], with: ['I drink tea with milk', 'Eu bebo chá com leite'], without: ['I drink coffee without sugar', 'Eu bebo café sem açúcar'], inside: ['I am inside the house', 'Eu estou dentro da casa'], outside: ['The children are outside', 'As crianças estão lá fora'], out: ['I go out', 'Eu saio'], between: ['The bank is between the school and the store', 'O banco fica entre a escola e a loja'], 'next to': ['The bank is next to the school', 'O banco fica ao lado da escola'], above: ['The picture is above the table', 'O quadro fica acima da mesa'], below: ['The bag is below the table', 'A bolsa fica abaixo da mesa'], and: ['I work and study', 'Eu trabalho e estudo'], or: ['Tea or coffee?', 'Chá ou café?'], also: ['I also speak English', 'Eu também falo inglês'], but: ['I am tired, but I study', 'Estou cansado, mas estudo'], although: ['Although I am tired, I study', 'Embora esteja cansado, eu estudo'], because: ['I study because I like English', 'Eu estudo porque gosto de inglês'], so: ['I am tired, so I go home', 'Estou cansado, por isso vou para casa'], if: ['If you need help, call me', 'Se precisas de ajuda, liga-me'], both: ['Both children are here', 'As duas crianças estão aqui'], most: ['Most people work', 'A maioria das pessoas trabalha'], more: ['I need more water', 'Eu preciso de mais água'], less: ['I need less sugar', 'Eu preciso de menos açúcar'], only: ['I have only one book', 'Eu tenho só um livro'], still: ['I am still here', 'Eu ainda estou aqui'], already: ['She is already here', 'Ela já está aqui'], well: ['I speak English well', 'Eu falo inglês bem'], back: ['I am back', 'Eu estou de volta'], again: ['Say it again, please', 'Diz outra vez, por favor'],
};
const ordinalDays: Record<string, number> = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15, sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20, 'twenty-first': 21, thirtieth: 30, 'thirty-first': 31 };
const primaryMeaning = (item: ItemSpec) => item.pt.split(',')[0]?.toLowerCase() ?? item.pt.toLowerCase();
const countable = new Set(['egg', 'potato', 'tomato', 'onion', 'banana', 'mango', 'coconut', 'cashew', 'lemon', 'avocado', 'guava', 'papaya', 'pineapple', 'watermelon']);
function exampleFor(lesson: LessonSpec, item: ItemSpec): Pair {
  const en = item.en.toLowerCase(), pt = primaryMeaning(item);
  const existing = lesson.combos.find(([text]) => text.toLowerCase().includes(en));
  if (en === 'read' && lesson.id === '4.1') return ['I read books', 'Eu leio livros'];
  if (verbExamples[en] && /^4\.[123]$/.test(lesson.id)) return verbExamples[en];
  if (lesson.id.startsWith('6.') && connectorExamples[en]) return connectorExamples[en];
  if (/^7\.[34]$/.test(lesson.id) && ordinalDays[en]) return [`My birthday is on December ${en}`, `O meu aniversário é no dia ${ordinalDays[en]} de dezembro`];
  if (/^7\.[12]$/.test(lesson.id)) return [`My birthday is in ${item.en}`, `O meu aniversário é em ${pt}`];
  if (/^4\.(9|10)$/.test(lesson.id) && /day$/.test(en)) return [`I work on ${item.en}`, `Eu trabalho ${en === 'saturday' || en === 'sunday' ? 'no' : 'na'} ${pt}`];
  if (/^4\.(11|12|13|14|15|16)$/.test(lesson.id)) return [`I have ${en} books`, `Eu tenho ${pt} livros`];
  if (/^4\.(17|18|19)$/.test(lesson.id) || /^7\.(15|16)$/.test(lesson.id)) return [`I want ${countable.has(en) ? /^[aeiou]/.test(en) ? 'an ' : 'a ' : ''}${en}`, `Eu quero ${pt}`];
  if (/^5\.[45]$/.test(lesson.id)) return [`My car is ${en}`, `A cor do meu carro é ${pt}`];
  if (/^5\.(14|15|16)$/.test(lesson.id)) return [`I have ${/s$/.test(en) ? '' : 'a '}${en}`, `Eu tenho ${pt}`];
  if (/^5\.(17|18)$/.test(lesson.id)) return [`I go to work by ${en}`, `Eu vou para o trabalho de ${pt}`];
  if (/^6\.(24|25)$/.test(lesson.id)) return [`I am ${en} today`, `Hoje estou ${pt}`];
  if (/^6\.(21|22|23)$/.test(lesson.id)) return [`This is my ${en}`, `Este é o meu ${pt}`];
  if (/^7\.[89]$/.test(lesson.id)) return [`There is ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en} in the yard`, `Há ${/^(cow|goat|sheep)$/.test(en) ? 'uma' : 'um'} ${pt} no quintal`];
  if (/^7\.(26|27|28)$/.test(lesson.id)) return [`She is ${/^[aeiou]/.test(en) ? 'an' : 'a'} ${en}`, `A profissão dela é ${pt}`];
  if (/^7\.(23|24|25)$/.test(lesson.id)) return [`The ${en} is near my house`, `O local ${pt} fica perto da minha casa`];
  if (/^7\.(12)$/.test(lesson.id)) return [`It is ${en} today`, `Hoje o tempo está ${pt}`];
  if (existing) return [existing[0], existing[1]];
  if (item.en.trim().split(/\s+/).length > 2) return [item.en, item.pt];
  if (lesson.id === '7.35') return [`This is ${item.en}`, `Isto é ${pt}`];
  if (/^7\.(37)$/.test(lesson.id)) return [`I am from ${item.en === 'United States' ? 'the ' : ''}${item.en}`, `Eu sou de ${pt}`];
  if (lesson.id === '7.38') return [['english','portuguese'].includes(en) ? `I speak ${item.en}` : `I am ${item.en}`, ['english','portuguese'].includes(en) ? `Eu falo ${pt}` : `Eu sou ${pt}`];
  if (lesson.id === '7.33' && ['single','married'].includes(en)) return [`I am ${en}`, `Eu sou ${pt}`];
  if (lesson.id === '7.32' && en === 'wife') return ['This is my wife', 'Esta é a minha esposa'];
  if (/^7\.(31|32|33|34)$/.test(lesson.id)) return [`This is my ${en}`, `Esta pessoa é ${pt} da minha família`];
  if ((/s$/.test(en) || /^(men|women|children|people|teeth|feet|scissors)$/.test(en)) && !/^(glass|grass|boss)$/.test(en)) return [`These are ${en}`, `Estes são ${pt}`];
  return [`This is ${/^(grass|rain|sand|ground|hair|internet|lightning|thunder|glue|paper|music)$/.test(en) ? '' : /s$/.test(en) ? '' : /^[aeiou]/.test(en) ? 'an ' : 'a '}${en}`, `Isto é ${pt}`];
}
function usageFor(lesson: LessonSpec, item: ItemSpec, example: Pair) {
  const en = item.en.toLowerCase();
  if (!/quer dizer/.test(item.use)) return `${item.use} Experimenta esta expressão numa resposta completa, não só numa palavra.`;
  if (ordinalDays[en] && /^7\.[34]$/.test(lesson.id)) return `${item.en} indica a posição ${ordinalDays[en]} numa sequência, não a quantidade. Nas datas americanas, põe o mês antes do ordinal: December ${en}. Usa on quando dizes o dia completo.`;
  if (verbExamples[en] && /^4\.[123]$/.test(lesson.id)) return `Usa ${en} para falar da ação de ${primaryMeaning(item)}. Com I, you, we e they, mantém esta forma. ${en === 'listen' ? 'Antes do que ouves, usa to: listen to music.' : en === 'play' ? 'O complemento distingue brincar, jogar ou tocar: play with friends, play football, play music.' : `No exemplo, I indica quem faz a ação: ${example[0]}.`}`;
  if (lesson.id.startsWith('6.') && connectorExamples[en]) return `${lesson.intro} Nesta frase, ${en} liga ou posiciona as ideias: ${example[0]}. Repara no que vem antes e depois; não traduzas isoladamente.`;
  if (/^7\.[12]$/.test(lesson.id)) return `Usa ${item.en} para identificar o mês. Escreve com maiúscula e usa in antes do mês, mas on antes de uma data completa.`;
  if (/^5\.[45]$/.test(lesson.id)) return `${item.en} descreve a cor de uma coisa. Vem antes do nome (a ${en} car) ou depois de is (the car is ${en}); não ganha plural.`;
  if (/^5\.(17|18)$/.test(lesson.id)) return `${item.en} nomeia um meio de transporte. Para dizer como vais, usa by ${en}, sem a: ${example[0]}.`;
  if (/^6\.(24|25)$/.test(lesson.id)) return `Usa ${en} para descrever como te sentes. Em inglês, usa am/is/are, não have: ${example[0]}.`;
  return `Usa ${item.en} quando falas de ${primaryMeaning(item)} no tema ${lesson.title.toLowerCase()}. Insere a palavra numa frase: ${example[0]}. Repara na ordem das palavras e no artigo ou preposição do exemplo.`;
}
const clean = (text: string) => text.replace(/[.!]$/, '');
/** Question and answer are connected; no two exercise sentences masquerading as a conversation. */
function exchange(pair: Pair): Pair[] {
  const [raw, pt] = pair; const en = clean(raw).replace(/^I'm /i, "I am ").replace(/^It's /i, "It is ").replace(/^I'd like /i, "I would like ");
  let question = '', questionPt = '';
  const personal = en.match(/^I (am|was|can|will|would) (.+)$/i);
  const there = en.match(/^There (is|are|was|were) (.+)$/i);
  const subject = en.match(/^(He|She|It|This|That|We|They|The .+?|My .+?) (is|are|was|were) (.+)$/i);
  if (personal) { question = `${personal[1]?.toLowerCase() === 'am' ? 'Are' : personal[1]?.toLowerCase() === 'was' ? 'Were' : personal[1]} you ${personal[2]}?`; questionPt = `E tu? ${pt.replace(/^Eu /i, '')}?`; }
  else if (there) { question = `${there[1]} there ${there[2]}?`; questionPt = `${pt}?`; }
  else if (subject) { question = `${subject[2]} ${subject[1]?.toLowerCase().replace(/^my /, "your ")} ${subject[3]}?`; questionPt = `${pt}?`; }
  else if (/^I (?!don't|have only)/.test(en) && !en.includes(',')) { question = `Do you ${en.slice(2)}?`; questionPt = `E tu? ${pt.replace(/^Eu /i, '')}?`; }
  if (/^I don't /i.test(en)) { question = `Do you ${en.slice(8)}?`; questionPt = `E tu? ${pt}?`; }
  if (/^I can't /i.test(en)) { question = `Can you ${en.slice(8)}?`; questionPt = `E tu? ${pt}?`; }
  if (/^(We|They) (?!are|were)/i.test(en)) { const verb = en.replace(/^(We|They) /i, ''); question = `Do ${en.startsWith('We') ? 'you' : 'they'} ${verb}?`; questionPt = `${pt}?`; }
  if (/^(He|She) (?!is|was)/i.test(en)) { const subject = en.slice(0, en.indexOf(' ')); const rest = en.slice(en.indexOf(' ') + 1); const [verb = '', ...tail] = rest.split(' '); const base = verb === 'has' ? 'have' : verb === 'does' ? 'do' : /ies$/.test(verb) ? verb.slice(0,-3)+'y' : /(ches|shes|xes|oes)$/.test(verb) ? verb.slice(0,-2) : verb.replace(/s$/, ''); question = `Does ${subject.toLowerCase()} ${base} ${tail.join(' ')}?`; questionPt = `${pt}?`; }
  if (question) { const negative = /\bnot\b|n't/.test(en); return [[question.charAt(0).toUpperCase() + question.slice(1), questionPt], [`${negative ? 'No' : 'Yes'}. ${en}.`, `${negative ? 'Não' : 'Sim'}. ${pt}.`]]; }
  if (en.endsWith('?')) {
    if (/How much/i.test(en)) return [[en, pt], ['It is one hundred meticais', 'Custa cem meticais']];
    if (/What time/i.test(en)) return [[en, pt], ["It is seven o'clock", 'São sete horas']];
    if (/What are you doing/i.test(en)) return [[en, pt], ['I am studying English', 'Eu estou a estudar inglês']];
    if (/When is your birthday/i.test(en)) return [[en, pt], ['My birthday is in March', 'O meu aniversário é em março']];
    if (/Can you|Can I/i.test(en)) return [[en, pt], ['Yes, I can help you', 'Sim, posso ajudar-te']];
    if (/Do you/i.test(en)) return [[en, pt], ['Yes, I do', 'Sim']];
    if (/Does/i.test(en)) return [[en, pt], ['Yes, she does', 'Sim']];
    if (/Where/i.test(en)) return [[en, pt], ['It is near my house', 'Fica perto da minha casa']];
    if (/How was/i.test(en)) return [[en, pt], ['It was good. I studied English', 'Foi bom. Estudei inglês']];
  }
  if (/^(Go|Turn|Wait|Don't|Stop)/i.test(en)) return [['Can you help me, please?', 'Podes ajudar-me, por favor?'], [en, pt]];
  if (/^(A |An |Tea |Coffee )/i.test(en)) return [['What do you want?', 'O que queres?'], [`I want ${en.toLowerCase()}`, `Eu quero ${pt.toLowerCase()}`]];
  if (/^(It's|It is|Half past|Quarter|Three|Seven)/i.test(en)) return [['What time is it?', 'Que horas são?'], [en, pt]];
  return [['Can you help me, please?', 'Podes ajudar-me, por favor?'], [en, pt]];
}
export function polishTeaching(spec: ClassSpec): ClassSpec {
  if (spec.n < 4 || spec.n > 7) return spec;
  return { ...spec, lessons: spec.lessons.map(lesson => {
    const items = lesson.items.map(item => {
      const ex = item.ex ?? exampleFor(lesson, item);
      const reading = item.say?.[1] ?? pronunciationGuide(item.en);
      const note = item.say?.[0] ?? (/th/i.test(item.en) ? 'No th, põe a ponta da língua ligeiramente entre os dentes e deixa o ar passar. Não troques por t ou f.' : /^(knife|knee|write)/i.test(item.en) ? 'A primeira consoante escrita é muda. Começa pelo som que ouves no modelo, sem uma vogal extra no fim.' : 'Ouve a sílaba mais forte e liga os sons como no modelo americano. Não acrescentes uma vogal às consoantes finais.');
      return { ...item, use: usageFor(lesson, item, ex), ex, say: [note, reading] as Pair };
    });
    const first = items[0]?.ex ?? [lesson.combos[0]?.[0] ?? '', lesson.combos[0]?.[1] ?? ''] as Pair;
    const second = items[1]?.ex ?? [lesson.combos[1]?.[0] ?? '', lesson.combos[1]?.[1] ?? ''] as Pair;
    const talk = [...exchange(first), ...exchange(second)];
    return { ...lesson, items, talk, ...(spec.n >= 6 ? { intro: `${lesson.intro} Aprende em blocos de até três itens. Entre os blocos podes fazer uma pausa; o tema e a provinha continuam completos.` } : {}) };
  }) };
}
