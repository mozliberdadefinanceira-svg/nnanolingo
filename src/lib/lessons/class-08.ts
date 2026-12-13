import { lesson as l, vocabulary as v } from "./authoring";
import type { ClassSpec } from "./spec";

/** 8ª classe — Contar o que aconteceu (curriculum v6). */
export const CLASS_8: ClassSpec = { n: 8, stage: "A2+ · Contar o que aconteceu", title: "Contar o que aconteceu", goal: "Contar o passado com qualquer verbo: regulares, irregulares, perguntas com did e histórias ligadas.", lessons: [
 l("8.1", "Passado dos verbos regulares", "⏪", "Para falar do passado, a maior parte dos verbos ganha ed no fim. A forma é igual para todas as pessoas: I worked, she worked, they worked.", [
  ["I worked yesterday", "Eu trabalhei ontem", "Work passa a worked. O ed aqui soa como um t curto: uârkt."],
  ["We played soccer", "Nós jogámos futebol", "Play passa a played. O ed aqui soa como d: plêid."],
  ["She studied English", "Ela estudou inglês", "Study termina em consoante mais y: o y muda para i e junta-se ed. Studied."],
  ["I wanted water", "Eu queria água", "Depois de t ou d, o ed ganha uma sílaba e soa id: UÓN-tid."],
  ["He cooked dinner", "Ele cozinhou o jantar", "Cook passa a cooked, com som de t no fim: kukt."],
 ], [["I worked and studied yesterday", "Eu trabalhei e estudei ontem", "en-pt"], ["She cooked dinner yesterday", "Ela cozinhou o jantar ontem", "pt-en"]]),
 l("8.2", "Verbos irregulares (1)", "🔀", "Alguns verbos muito usados não ganham ed. Têm uma forma própria no passado, que se aprende de cor. Hoje são cinco.", [
  ["I went", "Eu fui", "Went é o passado de go.", "I went to school yesterday.", "Eu fui à escola ontem."],
  ["I had", "Eu tive", "Had é o passado de have. Também pode ser eu tinha.", "I had a car.", "Eu tinha um carro."],
  ["I did", "Eu fiz", "Did é o passado de do.", "I did my homework.", "Eu fiz o meu trabalho de casa."],
  ["I ate", "Eu comi", "Ate é o passado de eat. Diz êit.", "I ate rice and fish.", "Eu comi arroz e peixe."],
  ["I drank", "Eu bebi", "Drank é o passado de drink.", "I drank water.", "Eu bebi água."],
 ], [["I went to the market and ate fish", "Eu fui ao mercado e comi peixe", "en-pt"], ["She had a car", "Ela tinha um carro", "pt-en"]]),
 l("8.3", "Verbos irregulares (2)", "🔀", "Mais cinco verbos irregulares no passado. A forma é a mesma para todas as pessoas.", [
  ["I saw", "Eu vi", "Saw é o passado de see.", "I saw my friend yesterday.", "Eu vi o meu amigo ontem."],
  ["I came", "Eu vim", "Came é o passado de come.", "She came home.", "Ela veio para casa."],
  ["I got", "Eu recebi", "Got é o passado de get: receber, conseguir ou apanhar.", "I got a message.", "Eu recebi uma mensagem."],
  ["I made", "Eu fiz", "Made é o passado de make: fazer no sentido de preparar ou construir.", "I made dinner.", "Eu fiz o jantar."],
  ["I took", "Eu apanhei", "Took é o passado de take: apanhar, levar ou tomar.", "I took the bus.", "Eu apanhei o autocarro."],
 ], [["I took the bus and saw my friend", "Eu apanhei o autocarro e vi o meu amigo", "en-pt"], ["He made dinner", "Ele fez o jantar", "pt-en"]]),
 l("8.4", "Verbos irregulares (3)", "🔀", "Mais cinco verbos irregulares. Atenção a read: escreve-se igual no passado, mas lê-se réd.", [
  ["I bought", "Eu comprei", "Bought é o passado de buy. Diz bót, sem pronunciar o gh.", "I bought bread.", "Eu comprei pão."],
  ["I said", "Eu disse", "Said é o passado de say. Diz séd.", "She said hello.", "Ela disse olá."],
  ["I gave", "Eu dei", "Gave é o passado de give.", "I gave him a book.", "Eu dei-lhe um livro."],
  ["I wrote", "Eu escrevi", "Wrote é o passado de write. O w não se ouve.", "I wrote a message.", "Eu escrevi uma mensagem."],
  ["I read", "Eu li", "Read no passado escreve-se igual, mas soa réd.", "I read a book yesterday.", "Eu li um livro ontem."],
 ], [["I bought a book and read it", "Eu comprei um livro e li-o", "en-pt"], ["She wrote a message", "Ela escreveu uma mensagem", "pt-en"]]),
 l("8.5", "Verbos irregulares (4)", "🔀", "Mais cinco verbos irregulares, muito usados para contar o dia.", [
  ["I slept", "Eu dormi", "Slept é o passado de sleep.", "I slept well.", "Eu dormi bem."],
  ["I spoke", "Eu falei", "Spoke é o passado de speak.", "I spoke English.", "Eu falei inglês."],
  ["I left", "Eu saí", "Left é o passado de leave: sair ou deixar. Não confundas com left, esquerda.", "I left home at seven.", "Eu saí de casa às sete."],
  ["I found", "Eu encontrei", "Found é o passado de find.", "I found my phone.", "Eu encontrei o meu telefone."],
  ["I knew", "Eu sabia", "Knew é o passado de know. O k não se ouve: niú.", "I knew the answer.", "Eu sabia a resposta."],
 ], [["I left home and found my friend", "Eu saí de casa e encontrei o meu amigo", "en-pt"], ["We slept well", "Nós dormimos bem", "pt-en"]]),
 l("8.6", "Verbos irregulares (5)", "🔀", "Os últimos cinco dos vinte e cinco verbos irregulares mais usados.", [
  ["I thought", "Eu pensei", "Thought é o passado de think. Diz thót, com a língua entre os dentes.", "I thought about you.", "Eu pensei em ti."],
  ["I told", "Eu contei", "Told é o passado de tell: contar ou dizer a alguém.", "I told her my name.", "Eu disse-lhe o meu nome."],
  ["I met", "Eu conheci", "Met é o passado de meet: conhecer ou encontrar alguém.", "I met your brother.", "Eu conheci o teu irmão."],
  ["I paid", "Eu paguei", "Paid é o passado de pay.", "I paid by card.", "Eu paguei com cartão."],
  ["I began", "Eu comecei", "Began é o passado de begin.", "I began to study.", "Eu comecei a estudar."],
 ], [["I met your sister and told her my name", "Eu conheci a tua irmã e disse-lhe o meu nome", "en-pt"], ["He paid for the food", "Ele pagou a comida", "pt-en"]]),
 l("8.7", "Did e didn't", "❓", "Para perguntar e negar no passado usamos did e didn't. Depois de did, o verbo volta à forma normal: did you go, nunca did you went.", [
  ["Did you go?", "Tu foste?", "Did marca a pergunta no passado. O verbo fica na forma normal: go."],
  ["I didn't go", "Eu não fui", "Didn't é did not. Depois dele, o verbo fica na forma normal."],
  ["Yes, I did", "Sim, fui", "Resposta curta afirmativa: repete-se did."],
  ["No, I didn't", "Não, não fui", "Resposta curta negativa."],
  ["What did you eat?", "O que comeste?", "A palavra de pergunta vem antes de did."],
 ], [["Did you see my phone? No, I didn't", "Viste o meu telefone? Não, não vi", "en-pt"], ["She didn't work yesterday", "Ela não trabalhou ontem", "pt-en"]]),
 v("8.8", "Expressões de tempo passado", "🗓️", [["Last night", "Ontem à noite"], ["Last week", "Na semana passada"], ["Last year", "No ano passado"], ["Two days ago", "Há dois dias"], ["In 2020", "Em 2020"]], ["I went to Beira last week", "Eu fui à Beira na semana passada"], ["I met her two days ago", "Eu conheci-a há dois dias"], "Last vem antes do tempo: last week. Ago vem depois: two days ago."),
 v("8.9", "Contar uma história", "📖", [["First", "Primeiro"], ["Then", "Depois"], ["After that", "Depois disso"], ["Suddenly", "De repente"], ["Finally", "Por fim"]], ["First I ate, then I left home", "Primeiro eu comi, depois saí de casa"], ["Finally, we found the house", "Por fim, encontrámos a casa"], "Estas palavras põem os acontecimentos por ordem e vêm no início da frase."),
 l("8.10", "Situação real: o fim de semana", "🎉", "Vais contar o teu fim de semana com os verbos que já conheces no passado.", [
  ["How was your weekend?", "Como foi o teu fim de semana?", "Pergunta habitual à segunda-feira entre colegas e amigos."],
  ["I went to the market", "Eu fui ao mercado", "Went to mais o lugar."],
  ["I visited my family", "Eu visitei a minha família", "Visit é regular: visited, com som id no fim."],
  ["It was amazing", "Foi incrível", "Amazing é muito bom, incrível."],
  ["I stayed at home", "Eu fiquei em casa", "Stay é regular: stayed. At home, sem the."],
 ], [["How was your weekend? It was amazing", "Como foi o teu fim de semana? Foi incrível", "en-pt"], ["I visited my family last weekend", "Eu visitei a minha família no fim de semana passado", "pt-en"]]),
 l("8.11", "Ações em andamento no passado", "⏳", "Para dizer o que estava a acontecer num momento do passado, usa was ou were mais o verbo com ing. When liga essa ação a outra que a interrompeu.", [
  ["I was sleeping", "Eu estava a dormir", "Was mais sleeping: a ação estava em andamento."],
  ["They were working", "Eles estavam a trabalhar", "Com you, we e they usa-se were."],
  ["I was sleeping when you called", "Eu estava a dormir quando ligaste", "A ação longa leva was mais ing. A ação curta, que interrompe, fica no passado simples."],
  ["What were you doing?", "O que estavas a fazer?", "Na pergunta, were vem antes da pessoa."],
  ["I wasn't listening", "Eu não estava a ouvir", "A negativa faz-se com wasn't ou weren't."],
 ], [["She was cooking when I came home", "Ela estava a cozinhar quando eu cheguei a casa", "en-pt"], ["What were you doing last night?", "O que estavas a fazer ontem à noite?", "pt-en"]]),
 l("8.12", "Could e couldn't", "💪", "Could é o passado de can. Diz o que conseguias fazer antes. Couldn't diz o que não conseguias.", [
  ["I could swim", "Eu sabia nadar", "Could mais o verbo na forma normal. Diz kud, sem pronunciar o l."],
  ["I couldn't sleep", "Eu não consegui dormir", "Couldn't é could not."],
  ["Could you read?", "Tu sabias ler?", "Na pergunta, could vem antes da pessoa."],
  ["I could swim when I was five", "Eu sabia nadar quando tinha cinco anos", "When I was five: quando eu tinha cinco anos. A idade usa was."],
 ], [["I couldn't sleep last night", "Eu não consegui dormir ontem à noite", "en-pt"], ["She could read when she was five", "Ela sabia ler quando tinha cinco anos", "pt-en"]]),
 v("8.13", "Movimento", "🚶", [["Into", "Para dentro de"], ["Out of", "Para fora de"], ["Through", "Através de"], ["Across", "Para o outro lado de"], ["Along", "Ao longo de"], ["Past", "Para lá de"]], ["She went into the house", "Ela entrou na casa"], ["We walked along the river", "Nós caminhámos ao longo do rio"], "Estas palavras mostram a direção do movimento e vêm depois do verbo: go into, walk across."),
 v("8.14", "Preencher um formulário americano", "📝", [["First name", "Primeiro nome"], ["Last name", "Apelido"], ["Date of birth", "Data de nascimento"], ["Address", "Morada"], ["ZIP code", "Código postal"]], ["My last name is Macuácua", "O meu apelido é Macuácua"], ["What is your address?", "Qual é a tua morada?"], "Nos Estados Unidos, a data de nascimento escreve-se mês, dia e ano. No Brasil, last name é sobrenome e address é endereço."),
 l("8.15", "Conversa final: o que fizeste ontem?", "💬", "Vais juntar tudo desta classe para contar o teu dia de ontem.", [
  ["What did you do yesterday?", "O que fizeste ontem?", "A pergunta mais útil para começar uma conversa sobre o passado."],
  ["I woke up at six", "Eu acordei às seis", "Woke up é o passado de wake up."],
  ["Then I went to work", "Depois fui trabalhar", "Then liga o que veio a seguir. Go to work, sem the."],
  ["I didn't watch television", "Eu não assisti à televisão", "Didn't mais o verbo na forma normal."],
  ["I was tired, so I slept", "Eu estava cansado, por isso dormi", "So liga a causa ao resultado."],
 ], [["What did you do yesterday? I went to work", "O que fizeste ontem? Eu fui trabalhar", "en-pt"], ["First I woke up, then I ate", "Primeiro eu acordei, depois comi", "pt-en"]]),
] };
