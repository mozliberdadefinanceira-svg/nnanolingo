import { lesson as l } from "./authoring";
import type { ClassSpec } from "./spec";

/** 12ª classe — Perguntar e descrever com precisão (curriculum v6). */
export const CLASS_12: ClassSpec = { n: 12, stage: "B1 completo · Perguntar e descrever com precisão", title: "Perguntar e descrever com precisão", goal: "Fechar o B1: perguntar com educação, descrever com detalhe, reclamar e resolver situações do dia a dia.", lessons: [
 l("12.1", "Perguntas indiretas", "🙋", "Uma pergunta indireta é mais educada. Atenção: depois da abertura, a ordem volta a ser a de uma frase normal. Where is the bank passa a do you know where the bank is.", [
  ["Do you know where the bank is?", "Sabe onde fica o banco?", "O is vai para o fim: where the bank is."],
  ["Could you tell me what time it is?", "Podia dizer-me que horas são?", "What time it is, e não what time is it."],
  ["I wonder if she is at home", "Pergunto-me se ela está em casa", "I wonder if: para perguntas de sim ou não."],
  ["Do you know if the store is open?", "Sabe se a loja está aberta?", "If substitui a pergunta de sim ou não."],
 ], [["Could you tell me where the pharmacy is?", "Podia dizer-me onde fica a farmácia?", "en-pt"], ["Do you know what time it is?", "Sabe que horas são?", "pt-en"]]),
 l("12.2", "Question tags", "🔚", "Uma question tag é uma pergunta curta no fim da frase, como o nosso não é. Frase afirmativa pede tag negativa. Se a voz sobe, perguntas mesmo; se desce, só confirmas.", [
  ["It's hot, isn't it?", "Está calor, não está?", "Is pede isn't."],
  ["You like coffee, don't you?", "Tu gostas de café, não gostas?", "Verbo no presente pede don't."],
  ["He came, didn't he?", "Ele veio, não veio?", "Verbo no passado pede didn't."],
  ["You can swim, can't you?", "Tu sabes nadar, não sabes?", "Can pede can't."],
  ["She isn't here, is she?", "Ela não está aqui, pois não?", "Frase negativa pede tag afirmativa."],
 ], [["You are from Mozambique, aren't you?", "Tu és de Moçambique, não és?", "en-pt"], ["It's cold today, isn't it?", "Está frio hoje, não está?", "pt-en"]]),
 l("12.3", "Verbos seguidos de -ing", "🎯", "Depois de alguns verbos, o verbo seguinte leva ing, e nunca to.", [
  ["I enjoy cooking", "Eu gosto de cozinhar", "Enjoy mais ing. Nunca enjoy to cook."],
  ["I finished reading", "Eu acabei de ler", "Finish mais ing."],
  ["I avoid eating sugar", "Eu evito comer açúcar", "Avoid mais ing."],
  ["Do you mind waiting?", "Importa-se de esperar?", "Mind mais ing: pedido educado."],
  ["I suggest going by bus", "Eu sugiro ir de autocarro", "Suggest mais ing."],
  ["Keep trying", "Continua a tentar", "Keep mais ing: continuar."],
 ], [["I enjoy reading books", "Eu gosto de ler livros", "en-pt"], ["Do you mind waiting here?", "Importa-se de esperar aqui?", "pt-en"]]),
 l("12.4", "Verbos seguidos de to", "➡️", "Depois de outros verbos, o verbo seguinte leva to.", [
  ["I decided to stay", "Eu decidi ficar", "Decide mais to."],
  ["I hope to see you", "Eu espero ver-te", "Hope mais to."],
  ["I plan to travel", "Eu planeio viajar", "Plan mais to."],
  ["I promise to call", "Eu prometo ligar", "Promise mais to."],
  ["He refused to pay", "Ele recusou-se a pagar", "Refuse mais to."],
  ["I can't afford to buy it", "Eu não tenho dinheiro para o comprar", "Afford: ter dinheiro suficiente. Usa-se quase sempre com can ou can't."],
 ], [["I decided to study English", "Eu decidi estudar inglês", "en-pt"], ["I hope to see you tomorrow", "Eu espero ver-te amanhã", "pt-en"]]),
 l("12.5", "Preposição mais -ing", "🔗", "Depois de uma preposição, como in, at ou after, o verbo leva sempre ing.", [
  ["I am interested in learning", "Eu estou interessado em aprender", "Interested in mais ing."],
  ["She is good at cooking", "Ela é boa a cozinhar", "Good at mais ing."],
  ["After eating, I went out", "Depois de comer, eu saí", "After mais ing."],
  ["Before leaving, call me", "Antes de saíres, liga-me", "Before mais ing."],
  ["Thank you for helping", "Obrigado por ajudares", "For mais ing."],
 ], [["I am interested in learning English", "Eu estou interessado em aprender inglês", "en-pt"], ["Thank you for coming", "Obrigado por teres vindo", "pt-en"]]),
 l("12.6", "Bored ou boring? Advérbios", "😴", "Adjetivos com ed dizem como te sentes. Com ing, dizem como a coisa é. Os advérbios ganham ly, mas hard, fast e well são especiais.", [
  ["I am bored", "Eu estou aborrecido", "Bored: é o que sentes."],
  ["The movie is boring", "O filme é aborrecido", "Boring: é como o filme é. I am boring quer dizer que tu és aborrecido."],
  ["She speaks slowly", "Ela fala devagar", "Slow mais ly: como ela fala."],
  ["He works hard", "Ele trabalha muito", "Hard não ganha ly. Hardly quer dizer quase não."],
  ["She drives fast", "Ela conduz depressa", "Fast não muda."],
  ["You speak English well", "Tu falas bem inglês", "Well é o advérbio de good. Nunca speak good."],
 ], [["I am bored because the movie is boring", "Eu estou aborrecido porque o filme é aborrecido", "en-pt"], ["He speaks English well", "Ele fala bem inglês", "pt-en"]]),
 l("12.7", "Too, enough, so e such", "📏", "Too é demasiado. Enough é suficiente e vem depois do adjetivo. So e such dão força: so com adjetivo, such com nome.", [
  ["It is too expensive", "É demasiado caro", "Too vem antes do adjetivo e mostra um problema."],
  ["It is big enough", "É suficientemente grande", "Enough vem depois do adjetivo."],
  ["I don't have enough money", "Eu não tenho dinheiro suficiente", "Com um nome, enough vem antes."],
  ["It is so beautiful", "É tão bonito", "So mais adjetivo."],
  ["It is such a beautiful day", "Está um dia tão bonito", "Such mais a mais adjetivo mais nome."],
 ], [["This phone is too expensive", "Este telefone é demasiado caro", "en-pt"], ["It is such a good book", "É um livro tão bom", "pt-en"]]),
 l("12.8", "Voz passiva no presente e no passado", "🏗️", "Usa-se a passiva quando quem faz a ação não importa ou não se sabe. Forma-se com to be mais o particípio. By diz quem fez.", [
  ["It is made in China", "É feito na China", "Is mais made."],
  ["Phones are sold here", "Vendem-se telefones aqui", "Are mais sold, particípio de sell."],
  ["The house was built in 1990", "A casa foi construída em 1990", "Was mais built, particípio de build."],
  ["The keys were found", "As chaves foram encontradas", "Were mais found."],
  ["It was written by my brother", "Foi escrito pelo meu irmão", "By diz quem fez."],
 ], [["This car was made in Japan", "Este carro foi feito no Japão", "en-pt"], ["The book was written by my friend", "O livro foi escrito pelo meu amigo", "pt-en"]]),
 l("12.9", "Orações relativas", "🧷", "Estas palavras ligam uma informação à pessoa ou coisa de que falas. Quando that é o objeto, podes tirá-lo: the book I read.", [
  ["The man who lives here", "O homem que mora aqui", "Who para pessoas."],
  ["The phone which I bought", "O telefone que eu comprei", "Which para coisas."],
  ["The book that I read", "O livro que eu li", "That serve para pessoas e coisas. Aqui pode sair: the book I read."],
  ["The house where I live", "A casa onde eu moro", "Where para lugares."],
  ["The woman whose car is red", "A mulher cujo carro é vermelho", "Whose mostra a quem pertence."],
 ], [["This is the house where I was born", "Esta é a casa onde eu nasci", "en-pt"], ["The man who lives here is my uncle", "O homem que mora aqui é o meu tio", "pt-en"]]),
 l("12.10", "Mais condições", "🧊", "Para factos sempre verdadeiros, usa if mais presente nas duas partes. Unless é a não ser que. As long as é desde que. In case é para o caso de.", [
  ["If you heat ice, it melts", "Se aqueceres gelo, ele derrete", "Facto sempre verdadeiro: presente nas duas partes."],
  ["I won't go unless you come", "Eu não vou, a não ser que tu venhas", "Unless quer dizer if not."],
  ["You can stay as long as you are quiet", "Podes ficar, desde que fiques calado", "As long as: com essa condição."],
  ["Take an umbrella in case it rains", "Leva um guarda-chuva para o caso de chover", "In case: por precaução."],
 ], [["I will help you as long as you study", "Eu ajudo-te, desde que estudes", "en-pt"], ["Take your phone in case I call", "Leva o telefone para o caso de eu ligar", "pt-en"]]),
 l("12.11", "Concordar: so do I, neither do I", "🤝", "Para dizer eu também, usa so do I ou me too. Para dizer eu também não, usa neither do I ou me neither.", [
  ["So do I", "Eu também", "Responde a uma frase afirmativa no presente: I like tea. So do I."],
  ["Neither do I", "Eu também não", "Responde a uma frase negativa: I don't like fish. Neither do I."],
  ["Me too", "Eu também", "Forma curta e informal."],
  ["Me neither", "Eu também não", "Forma curta e informal para frases negativas."],
 ], [["I like coffee. So do I", "Eu gosto de café. Eu também", "en-pt"], ["I don't work on Sunday. Neither do I", "Eu não trabalho ao domingo. Eu também não", "pt-en"]]),
 l("12.12", "Escolher: both… and, either… or", "🔀", "Both… and junta duas coisas. Either… or dá a escolher uma das duas.", [
  ["Both rice and fish", "Tanto arroz como peixe", "Both… and: as duas coisas.", "I like both rice and fish.", "Eu gosto tanto de arroz como de peixe."],
  ["Either tea or coffee", "Ou chá ou café", "Either… or: uma das duas.", "You can have either tea or coffee.", "Podes tomar ou chá ou café."],
  ["Both of them", "Os dois", "Both of mais pronome.", "Both of them are here.", "Os dois estão aqui."],
  ["Either is fine", "Qualquer um serve", "Quando não tens preferência.", "Tea or coffee? Either is fine.", "Chá ou café? Qualquer um serve."],
 ], [["I speak both Portuguese and English", "Eu falo tanto português como inglês", "en-pt"], ["We can go either today or tomorrow", "Podemos ir ou hoje ou amanhã", "pt-en"]]),
 l("12.13", "Situação real: reclamar e devolver", "🧾", "Palavras para devolver uma compra e reclamar com educação.", [
  ["Receipt", "Recibo", "O papel que prova a compra. O p não se ouve: ri-SIT.", "Here is my receipt.", "Aqui está o meu recibo."],
  ["Refund", "Reembolso", "Receber o dinheiro de volta.", "I'd like a refund.", "Eu queria um reembolso."],
  ["Exchange", "Troca", "Trocar por outro produto.", "Can I exchange it?", "Posso trocá-lo?"],
  ["Warranty", "Garantia", "O período em que a loja arranja ou troca.", "Is it under warranty?", "Está na garantia?"],
  ["Complaint", "Reclamação", "O que fazes quando algo está mal.", "I'd like to make a complaint.", "Eu queria fazer uma reclamação."],
  ["Manager", "Gerente", "O responsável pela loja.", "Could I speak to the manager?", "Podia falar com o gerente?"],
 ], [["I'd like a refund. Here is my receipt", "Eu queria um reembolso. Aqui está o meu recibo", "en-pt"], ["Could I speak to the manager?", "Podia falar com o gerente?", "pt-en"]]),
 l("12.14", "Conversa final: resolver uma reclamação", "💬", "Vais resolver uma reclamação numa loja, com perguntas educadas e descrições precisas.", [
  ["I bought this phone last week", "Eu comprei este telefone na semana passada", "Começa por dizer o que compraste e quando."],
  ["It was sold as new, but it is broken", "Foi vendido como novo, mas está avariado", "Passiva: was sold."],
  ["Could you tell me if I can exchange it?", "Podia dizer-me se posso trocá-lo?", "Pergunta indireta com if."],
  ["I'd like to speak to the manager", "Eu queria falar com o gerente", "Pedido educado."],
  ["That's fine, thank you for helping", "Está bem, obrigado por ajudar", "For mais ing para agradecer."],
 ], [["I bought this last week, but it is not working", "Eu comprei isto na semana passada, mas não está a funcionar", "en-pt"], ["Could you tell me if I can have a refund?", "Podia dizer-me se posso ter um reembolso?", "pt-en"]]),
] };
