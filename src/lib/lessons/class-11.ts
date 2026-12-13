import { lesson as l } from "./authoring";
import type { ClassSpec } from "./spec";

/** 11ª classe — Ligar o passado ao presente (curriculum v6). */
export const CLASS_11: ClassSpec = { n: 11, stage: "B1 · Ligar o passado ao presente", title: "Ligar o passado ao presente", goal: "Usar todos os tempos do passado com segurança e contar experiências de vida.", lessons: [
 l("11.1", "For, since, just e recently", "⏱️", "O present perfect liga o passado ao agora. For diz a duração. Since diz o ponto de partida. Just é agora mesmo. Recently é há pouco tempo.", [
  ["I have lived here for five years", "Eu moro aqui há cinco anos", "For mais a duração: for five years. Em português usa-se o presente; em inglês, have lived."],
  ["I have lived here since 2020", "Eu moro aqui desde 2020", "Since mais o momento em que começou."],
  ["I have just arrived", "Eu acabei de chegar", "Just vem entre have e o particípio."],
  ["I have seen her recently", "Eu vi-a há pouco tempo", "Recently costuma vir no fim."],
  ["How long have you lived here?", "Há quanto tempo moras aqui?", "How long pergunta pela duração."],
 ], [["How long have you worked here? For two years", "Há quanto tempo trabalhas aqui? Há dois anos", "en-pt"], ["I have just eaten", "Eu acabei de comer", "pt-en"]]),
 l("11.2", "Present perfect ou passado simples?", "🔁", "Se a ação acabou e dizes quando, usa o passado simples. Se continua até agora, ou não dizes quando, usa o present perfect.", [
  ["I lived there in 2019", "Eu morei lá em 2019", "Acabou e tem data: passado simples."],
  ["I have lived there", "Eu já morei lá", "Experiência de vida, sem dizer quando: present perfect."],
  ["I have lived here since May", "Eu moro aqui desde maio", "Ainda moras: present perfect."],
  ["When did you arrive?", "Quando chegaste?", "Com when, pergunta-se com o passado simples."],
  ["I saw him yesterday", "Eu vi-o ontem", "Com yesterday nunca se usa have seen."],
 ], [["I have been to Beira. I went there last year", "Eu já fui à Beira. Fui lá no ano passado", "en-pt"], ["I saw her yesterday", "Eu vi-a ontem", "pt-en"]]),
 l("11.3", "Present perfect continuous", "🏃", "Have been mais o verbo com ing mostra uma ação que começou antes e ainda está a acontecer, ou que acabou há instantes.", [
  ["I have been studying", "Eu tenho estado a estudar", "Have been mais studying: a ação continua."],
  ["She has been working all day", "Ela tem estado a trabalhar o dia todo", "Com he, she e it usa-se has been."],
  ["How long have you been waiting?", "Há quanto tempo estás à espera?", "Pergunta pela duração de algo que ainda decorre."],
  ["I've read the book", "Eu li o livro", "I've read: o livro está terminado."],
  ["I've been reading the book", "Eu tenho estado a ler o livro", "I've been reading: ainda não acabei."],
 ], [["I have been waiting for an hour", "Eu estou à espera há uma hora", "en-pt"], ["How long have you been studying English?", "Há quanto tempo estudas inglês?", "pt-en"]]),
 l("11.4", "Past perfect", "⏮️", "Had mais o particípio mostra o que aconteceu antes de outro momento do passado. É o passado do passado.", [
  ["I had eaten", "Eu tinha comido", "Had mais particípio. A forma é igual para todas as pessoas."],
  ["The bus had left", "O autocarro tinha partido", "Aconteceu antes de outro momento do passado."],
  ["By the time I arrived, she had left", "Quando eu cheguei, ela já tinha saído", "By the time marca o momento limite."],
  ["After I had eaten, I went out", "Depois de ter comido, eu saí", "After liga a ação anterior à seguinte."],
  ["I hadn't seen him before", "Eu não o tinha visto antes", "Hadn't é had not."],
 ], [["By the time we arrived, the bus had left", "Quando nós chegámos, o autocarro já tinha partido", "en-pt"], ["I had eaten before I went out", "Eu tinha comido antes de sair", "pt-en"]]),
 l("11.5", "Used to e would: hábitos do passado", "🕰️", "Used to fala de um hábito ou estado do passado que já não existe. Would também serve para ações repetidas do passado.", [
  ["I used to play soccer", "Eu costumava jogar futebol", "Used to mais o verbo na forma normal. Hoje já não jogas."],
  ["I didn't use to like fish", "Eu não gostava de peixe", "Na negativa, com didn't, escreve-se use to, sem d."],
  ["Did you use to live here?", "Tu moravas aqui?", "Na pergunta, com did, também é use to."],
  ["We would walk to school", "Nós íamos a pé para a escola", "Would para uma ação que se repetia. Não se usa para estados."],
 ], [["I used to live in Beira", "Eu morava na Beira", "en-pt"], ["I didn't use to drink coffee", "Eu não bebia café", "pt-en"]]),
 l("11.6", "Be used to e get used to", "🧘", "Atenção: não confundas com a aula anterior. Be used to é estar habituado. Get used to é habituar-se. Depois vem um nome ou um verbo com ing.", [
  ["I am used to the heat", "Eu estou habituado ao calor", "Am used to mais um nome: já não te custa."],
  ["I am used to waking up early", "Eu estou habituado a acordar cedo", "Depois de used to, aqui, o verbo leva ing."],
  ["I am getting used to it", "Eu estou a habituar-me", "Get used to mostra o processo."],
  ["You will get used to it", "Vais habituar-te", "Frase muito comum para animar alguém."],
 ], [["I am used to working at night", "Eu estou habituado a trabalhar à noite", "en-pt"], ["You will get used to the food", "Vais habituar-te à comida", "pt-en"]]),
 l("11.7", "Contar histórias com vários tempos", "📚", "Cinco palavras para ligar os momentos de uma história. Atenção: eventually quer dizer por fim, e não eventualmente.", [
  ["While", "Enquanto", "Duas ações ao mesmo tempo.", "While I was cooking, he was reading.", "Enquanto eu cozinhava, ele lia."],
  ["When", "Quando", "Uma ação que acontece num momento.", "When I arrived, they were eating.", "Quando eu cheguei, eles estavam a comer."],
  ["As soon as", "Assim que", "Logo depois, sem demora.", "As soon as I saw her, I smiled.", "Assim que a vi, eu sorri."],
  ["Meanwhile", "Entretanto", "Noutro lugar, ao mesmo tempo.", "Meanwhile, my brother was sleeping.", "Entretanto, o meu irmão estava a dormir."],
  ["Eventually", "Por fim", "Depois de muito tempo ou esforço. Não é eventualmente.", "Eventually, we found the house.", "Por fim, encontrámos a casa."],
 ], [["As soon as I arrived, I called my mother", "Assim que cheguei, eu liguei à minha mãe", "en-pt"], ["Eventually, he found a job", "Por fim, ele encontrou um emprego", "pt-en"]]),
 l("11.8", "Situação real: casa e vizinhança", "🏘️", "Palavras para arrendar uma casa e falar com o senhorio e os vizinhos.", [
  ["Rent", "Renda", "O que se paga por mês pela casa. No Brasil, aluguel.", "The rent is expensive.", "A renda é cara."],
  ["Landlord", "Senhorio", "O dono da casa arrendada.", "I called the landlord.", "Eu liguei ao senhorio."],
  ["Neighbor", "Vizinho", "Quem mora ao lado. Escrita americana, sem u.", "My neighbor is friendly.", "O meu vizinho é simpático."],
  ["Fix", "Arranjar", "Consertar o que está avariado.", "Can you fix the door?", "Pode arranjar a porta?"],
  ["Lease", "Contrato de arrendamento", "O contrato que assinas para arrendar.", "I signed the lease.", "Eu assinei o contrato de arrendamento."],
  ["Utilities", "Água, luz e gás", "As contas da casa: água, eletricidade e gás.", "Are utilities included?", "A água e a luz estão incluídas?"],
 ], [["The landlord has fixed the door", "O senhorio arranjou a porta", "en-pt"], ["How much is the rent?", "Quanto é a renda?", "pt-en"]]),
 l("11.9", "Quando não usar the: falar em geral", "🚫", "Quando falas de uma coisa em geral, o inglês não usa artigo. Em português diz-se a vida é bela; em inglês, nunca the life is beautiful.", [
  ["Life is beautiful", "A vida é bela", "Life em geral: sem the."],
  ["People are friendly", "As pessoas são simpáticas", "People em geral: sem the."],
  ["I like music", "Eu gosto de música", "Música em geral: sem the."],
  ["Water is important", "A água é importante", "Água em geral: sem the."],
  ["The music is loud", "A música está alta", "Aqui falas de uma música concreta, a que está a tocar: com the."],
 ], [["Life is beautiful and people are friendly", "A vida é bela e as pessoas são simpáticas", "en-pt"], ["I like music", "Eu gosto de música", "pt-en"]]),
 l("11.10", "Quando não usar the: expressões fixas", "🏫", "Algumas expressões do dia a dia nunca levam the.", [
  ["Go to school", "Ir à escola", "Para estudar: sem the.", "The children go to school.", "As crianças vão à escola."],
  ["Go to work", "Ir trabalhar", "Sem the.", "I go to work at seven.", "Eu vou trabalhar às sete."],
  ["Go to bed", "Ir para a cama", "Ir deitar-se: sem the.", "I go to bed late.", "Eu vou para a cama tarde."],
  ["At home", "Em casa", "Sem the.", "She is at home.", "Ela está em casa."],
  ["By bus", "De autocarro", "Meio de transporte: by, sem artigo. No Brasil, de ônibus.", "I go to work by bus.", "Eu vou trabalhar de autocarro."],
 ], [["I go to work by bus", "Eu vou trabalhar de autocarro", "en-pt"], ["The children are at home", "As crianças estão em casa", "pt-en"]]),
 l("11.11", "Complementar: mudanças de vida", "🎓", "Quatro expressões para contar as grandes mudanças da vida.", [
  ["Move out", "Sair de casa", "Deixar a casa onde moravas.", "I moved out last year.", "Eu saí de casa no ano passado."],
  ["Graduate", "Formar-se", "Terminar a escola ou a universidade.", "She graduated in 2024.", "Ela formou-se em 2024."],
  ["Get married", "Casar-se", "Get mais married.", "They got married in May.", "Eles casaram-se em maio."],
  ["Retire", "Reformar-se", "Deixar de trabalhar por causa da idade. No Brasil, aposentar-se.", "My father has retired.", "O meu pai reformou-se."],
 ], [["They got married and moved out", "Eles casaram-se e saíram de casa", "en-pt"], ["My mother has retired", "A minha mãe reformou-se", "pt-en"]]),
 l("11.12", "Conversa final: como a tua vida mudou", "💬", "Vais contar como a tua vida mudou nos últimos anos, com os tempos do passado desta classe.", [
  ["How has your life changed?", "Como mudou a tua vida?", "Present perfect: a mudança chega até hoje."],
  ["I used to live with my parents", "Eu morava com os meus pais", "Hábito do passado que já não existe."],
  ["I have been working here since 2023", "Eu trabalho aqui desde 2023", "Começou antes e continua."],
  ["I had never lived alone before", "Eu nunca tinha morado sozinho antes", "Past perfect: antes dessa mudança."],
  ["I am used to it now", "Agora já estou habituado", "Be used to."],
 ], [["I used to live with my parents, but I moved out", "Eu morava com os meus pais, mas saí de casa", "en-pt"], ["I have been studying English for two years", "Eu estudo inglês há dois anos", "pt-en"]]),
] };
