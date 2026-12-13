import { lesson as l } from "./authoring";
import type { ClassSpec } from "./spec";

/** 14ª classe — Hipóteses e o que os outros disseram (curriculum v6). */
export const CLASS_14: ClassSpec = { n: 14, stage: "B2 · Hipóteses e o que os outros disseram", title: "Hipóteses e o que os outros disseram", goal: "Imaginar, desejar, deduzir e contar o que alguém disse.", lessons: [
 l("14.1", "Segunda condicional", "💭", "A segunda condicional fala de situações imaginárias ou pouco prováveis: if mais passado, e depois would mais verbo. Com todas as pessoas diz-se if I were, if he were. É essa a gramática de if I were you, que já usas desde a 10ª.", [
  ["If I had money, I would travel", "Se eu tivesse dinheiro, viajaria", "If mais passado, would mais verbo. Não tenho dinheiro: é imaginação."],
  ["If I were you, I would rest", "Se eu fosse tu, descansaria", "If I were, e não if I was: é a forma própria das hipóteses."],
  ["If I had time, I could help", "Se eu tivesse tempo, podia ajudar", "Could no lugar de would: seria capaz."],
  ["If it rained, we might stay home", "Se chovesse, talvez ficássemos em casa", "Might no lugar de would: talvez."],
  ["If I win, I will call you", "Se eu ganhar, ligo-te", "Primeira condicional: é possível que aconteça."],
  ["If I won, I would buy a house", "Se eu ganhasse, comprava uma casa", "Segunda condicional: é pouco provável. Compara win com won."],
 ], [["If I had a car, I would drive to work", "Se eu tivesse um carro, ia de carro para o trabalho", "en-pt", ["Se eu tivesse um carro, iria de carro para o trabalho", "Se eu tivesse um carro, conduzia para o trabalho"]], ["If I were you, I would study more", "Se eu fosse tu, estudava mais", "pt-en"]]),
 l("14.2", "Desejos e preferências", "🌠", "Para desejar que o presente fosse diferente, usa o passado depois de I wish e if only. I'd rather diz o que preferes. It's time mais passado diz que já devia ter acontecido.", [
  ["I wish I had a car", "Quem me dera ter um carro", "I wish mais passado: um desejo sobre o presente. Não tenho carro."],
  ["If only I knew the answer", "Se ao menos eu soubesse a resposta", "If only é como I wish, mas mais forte."],
  ["I'd rather stay home", "Eu prefiro ficar em casa", "I'd rather é I would rather. O verbo vem sem to."],
  ["It's time we left", "Está na hora de irmos embora", "It's time mais passado: já devíamos ter saído."],
 ], [["I wish I spoke English well", "Quem me dera falar bem inglês", "en-pt"], ["I'd rather go by bus", "Eu prefiro ir de autocarro", "pt-en", undefined, ["I would rather go by bus"]]]),
 l("14.3", "Discurso indireto: o tempo recua", "🗣️", "Quando contas o que alguém disse, o verbo recua um passo: is passa a was, will passa a would, can passa a could. Said usa-se sozinho. Told pede sempre a pessoa: told me.", [
  ["She said that she was tired", "Ela disse que estava cansada", "Ela disse: I am tired. Is passa a was."],
  ["He said that he would call", "Ele disse que ia ligar", "Ele disse: I will call. Will passa a would."],
  ["She said that she could come", "Ela disse que podia vir", "Ela disse: I can come. Can passa a could."],
  ["She told me that she was busy", "Ela disse-me que estava ocupada", "Told pede a pessoa: told me. Nunca said me."],
 ], [["He said that he was at home", "Ele disse que estava em casa", "en-pt"], ["She told me that she would help", "Ela disse-me que ia ajudar", "pt-en"]]),
 l("14.4", "Discurso indireto: tempo e lugar", "🧭", "Quando contas mais tarde o que alguém disse, as palavras de tempo e lugar também mudam, porque já não estás no mesmo dia nem no mesmo sítio.", [
  ["She said she was there", "Ela disse que estava lá", "Ela disse: I am here. Here passa a there."],
  ["He said he was busy then", "Ele disse que estava ocupado naquele momento", "Ele disse: I am busy now. Now passa a then."],
  ["She said she was working that day", "Ela disse que estava a trabalhar naquele dia", "Ela disse: I am working today. Today passa a that day."],
  ["He said he would come the next day", "Ele disse que vinha no dia seguinte", "Ele disse: I will come tomorrow. Tomorrow passa a the next day."],
  ["She said she had arrived the day before", "Ela disse que tinha chegado no dia anterior", "Ela disse: I arrived yesterday. Yesterday passa a the day before, e o passado recua para had mais particípio."],
 ], [["He said he would call the next day", "Ele disse que ia ligar no dia seguinte", "en-pt"], ["They said they were busy that day", "Eles disseram que estavam ocupados naquele dia", "pt-en"]]),
 l("14.5", "Discurso indireto: perguntas e ordens", "❔", "Para contar uma pergunta, usa asked mais if ou whether, ou a palavra de pergunta. A ordem volta a ser a de uma frase normal, sem do nem did. Para ordens e pedidos, usa to mais verbo.", [
  ["She asked if I was hungry", "Ela perguntou se eu tinha fome", "Ela perguntou: are you hungry? Pergunta de sim ou não pede if."],
  ["He asked whether I liked coffee", "Ele perguntou se eu gostava de café", "Whether é o mesmo que if, um pouco mais formal."],
  ["She asked where I lived", "Ela perguntou onde eu morava", "Ela perguntou: where do you live? O do desaparece."],
  ["He asked why I was late", "Ele perguntou porque eu estava atrasado", "A ordem é a de uma frase normal: I was, e não was I."],
  ["She told me to wait", "Ela disse-me para esperar", "Uma ordem: told me to mais verbo."],
  ["He asked me not to leave", "Ele pediu-me para não sair", "Um pedido negativo: not vem antes de to."],
 ], [["She asked where I worked", "Ela perguntou onde eu trabalhava", "en-pt"], ["He told me to wait here", "Ele disse-me para esperar aqui", "pt-en"]]),
 l("14.6", "Verbos para contar o que alguém disse", "📣", "Said e told servem para tudo, mas estes seis verbos dizem também a intenção de quem falou.", [
  ["Explain", "Explicar", "Dizer a razão ou como funciona.", "She explained that the bus was late.", "Ela explicou que o autocarro estava atrasado."],
  ["Suggest", "Sugerir", "Dar uma ideia. Pede ing, como viste na 12ª.", "He suggested going by taxi.", "Ele sugeriu ir de táxi."],
  ["Admit", "Admitir", "Reconhecer que é verdade.", "She admitted that she was wrong.", "Ela admitiu que estava errada."],
  ["Deny", "Negar", "Dizer que não é verdade.", "He denied that he was there.", "Ele negou que estivesse lá."],
  ["Promise", "Prometer", "Garantir que vais fazer. Pede to.", "She promised to call.", "Ela prometeu ligar."],
  ["Warn", "Avisar", "Dizer que há um perigo. Pede a pessoa.", "He warned me not to go.", "Ele avisou-me para não ir."],
 ], [["She promised to help me", "Ela prometeu ajudar-me", "en-pt"], ["He admitted that he was late", "Ele admitiu que estava atrasado", "pt-en"]]),
 l("14.7", "Deduzir sobre o presente", "🔎", "Estes verbos dizem quanta certeza tens sobre o que se passa agora. Must é quase certo que sim. Might, may e could são talvez. Can't é quase certo que não.", [
  ["He must be tired", "Ele deve estar cansado", "Must: tenho quase a certeza de que sim."],
  ["She might be at work", "Ela talvez esteja no trabalho", "Might: é possível, mas não sei."],
  ["He may be sick", "Ele pode estar doente", "May: é possível. Um pouco mais formal do que might."],
  ["They could be lost", "Eles podem estar perdidos", "Could: é uma possibilidade."],
  ["She can't be at home", "Ela não pode estar em casa", "Can't: tenho quase a certeza de que não. Para isto nunca se usa mustn't."],
 ], [["You must be hungry", "Deves estar com fome", "en-pt", ["Deves ter fome", "Você deve estar com fome", "Tu deves estar com fome"]], ["He can't be at work today", "Ele não pode estar no trabalho hoje", "pt-en", undefined, ["He cannot be at work today"]]]),
 l("14.8", "Phrasal verbs de pessoas e relações", "🫂", "Seis phrasal verbs para falar de família, amizades e de como as pessoas se dão.", [
  ["Get along with", "Dar-se bem com", "Ter uma boa relação com alguém.", "I get along with my neighbors.", "Eu dou-me bem com os meus vizinhos."],
  ["Look after", "Cuidar de, tomar conta de", "Tratar de uma pessoa ou de uma coisa.", "She looks after her mother.", "Ela cuida da mãe."],
  ["Bring up", "Criar, educar", "Criar uma criança até ser adulta.", "My grandmother brought me up.", "A minha avó criou-me."],
  ["Grow up", "Crescer", "Passar de criança a adulto.", "I grew up in Nampula.", "Eu cresci em Nampula."],
  ["Fall out", "Zangar-se", "Deixar de se dar bem depois de uma discussão.", "They fell out last year.", "Eles zangaram-se no ano passado."],
  ["Make up", "Fazer as pazes", "Voltar a ser amigos depois de uma zanga.", "They made up yesterday.", "Eles fizeram as pazes ontem."],
 ], [["I grew up with my grandmother", "Eu cresci com a minha avó", "en-pt"], ["I get along with my brother", "Eu dou-me bem com o meu irmão", "pt-en"]]),
 l("14.9", "Conversa final: dilemas", "💬", "Vais conversar com o NanoLingo sobre um dilema: o que farias se encontrasses uma carteira na rua?", [
  ["What would you do if you found a wallet?", "O que farias se encontrasses uma carteira?", "A pergunta dos dilemas: what would you do if mais passado."],
  ["If I found a wallet, I would look for the owner", "Se eu encontrasse uma carteira, procuraria o dono", "Segunda condicional."],
  ["He must be worried", "Ele deve estar preocupado", "Dedução com must."],
  ["My friend said that I should keep it", "O meu amigo disse que eu devia ficar com ela", "Discurso indireto com said that."],
  ["I'd rather give it back", "Eu prefiro devolvê-la", "I'd rather mais verbo sem to."],
  ["I wish I knew the owner", "Quem me dera conhecer o dono", "I wish mais passado."],
 ], [["If I found money, I would give it back", "Se eu encontrasse dinheiro, devolvia-o", "en-pt", ["Se eu encontrasse dinheiro, devolveria", "Se eu encontrasse dinheiro, eu devolvia"]], ["What would you do if you lost your phone?", "O que farias se perdesses o teu telefone?", "pt-en"]]),
] };
