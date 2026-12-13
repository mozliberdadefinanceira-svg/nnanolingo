import { lesson as l, vocabulary as v } from "./authoring";
import type { ClassSpec } from "./spec";

/** 9ª classe — Planos e comparações (curriculum v6). */
export const CLASS_9: ClassSpec = { n: 9, stage: "B1 · Planos e comparações", title: "Planos e comparações", goal: "Falar do futuro, comparar, lidar com quantidades, convidar e dar opiniões.", lessons: [
 l("9.1", "Going to: planos", "🧭", "Para falar de um plano já decidido, usa am, is ou are, mais going to, mais o verbo.", [
  ["I am going to travel", "Eu vou viajar", "O plano já está decidido. Na fala rápida ouve-se gonna, mas escreve-se going to."],
  ["She is going to study", "Ela vai estudar", "Com he, she e it usa-se is."],
  ["We are not going to work", "Nós não vamos trabalhar", "A negativa põe not depois de am, is ou are."],
  ["Are you going to come?", "Tu vais vir?", "Na pergunta, are vem antes da pessoa."],
  ["What are you going to do?", "O que vais fazer?", "Pergunta pelos planos de alguém."],
 ], [["I am going to visit my family", "Eu vou visitar a minha família", "en-pt"], ["What are you going to do tomorrow?", "O que vais fazer amanhã?", "pt-en"]]),
 l("9.2", "Will: decisões e promessas", "🤝", "Já viste will na 6ª Classe. Usa-se para uma decisão tomada no momento, uma promessa ou uma previsão. Para planos já feitos, prefere going to.", [
  ["I will help you", "Eu vou ajudar-te", "Decisão tomada agora, ao ouvir que alguém precisa de ajuda."],
  ["I'll call you", "Eu ligo-te", "I'll é a forma curta de I will. Diz áil."],
  ["I won't forget", "Eu não vou esquecer", "Won't é will not. É uma promessa."],
  ["Will you come?", "Tu vens?", "Na pergunta, will vem antes da pessoa."],
  ["It will rain tomorrow", "Vai chover amanhã", "Previsão sobre o futuro."],
 ], [["I'll call you tomorrow", "Eu ligo-te amanhã", "en-pt"], ["I won't forget your name", "Eu não vou esquecer o teu nome", "pt-en"]]),
 l("9.3", "Presente contínuo para combinações", "📆", "Quando já combinaste algo com alguém, com dia e hora, podes usar o presente contínuo com sentido de futuro.", [
  ["I'm meeting Ana on Friday", "Eu vou encontrar-me com a Ana na sexta-feira", "Já está combinado com a Ana."],
  ["We're leaving at seven", "Nós saímos às sete", "A hora já está marcada."],
  ["What are you doing tonight?", "O que vais fazer hoje à noite?", "Pergunta habitual antes de fazer um convite."],
  ["I'm not working tomorrow", "Eu não trabalho amanhã", "Negativa: já está decidido que não trabalhas."],
 ], [["I'm meeting my friend on Saturday", "Eu vou encontrar-me com o meu amigo no sábado", "en-pt"], ["What are you doing tonight?", "O que vais fazer hoje à noite?", "pt-en"]]),
 l("9.4", "Comparar: -er than e more than", "⚖️", "Para comparar, os adjetivos curtos ganham er. Os compridos levam more antes. Em ambos os casos segue-se than.", [
  ["Bigger than", "Maior do que", "Big dobra o g e ganha er.", "My house is bigger than your house.", "A minha casa é maior do que a tua casa."],
  ["Smaller than", "Mais pequeno do que", "Small mais er.", "The cat is smaller than the dog.", "O gato é mais pequeno do que o cão."],
  ["Cheaper than", "Mais barato do que", "Cheap mais er.", "Rice is cheaper than meat.", "O arroz é mais barato do que a carne."],
  ["More beautiful than", "Mais bonito do que", "Beautiful é comprido: usa-se more, sem er.", "Maputo is more beautiful than my city.", "Maputo é mais bonita do que a minha cidade."],
  ["More expensive than", "Mais caro do que", "Expensive é comprido: more expensive.", "The car is more expensive than the bicycle.", "O carro é mais caro do que a bicicleta."],
 ], [["My brother is taller than me", "O meu irmão é mais alto do que eu", "en-pt"], ["Meat is more expensive than rice", "A carne é mais cara do que o arroz", "pt-en"]]),
 l("9.5", "Better, worse e as... as", "🟰", "Good e bad têm comparativos próprios. Para dizer que duas coisas são iguais, usa as, adjetivo, as.", [
  ["Better than", "Melhor do que", "Comparativo de good. Nunca digas more good.", "This phone is better than my phone.", "Este telefone é melhor do que o meu."],
  ["Worse than", "Pior do que", "Comparativo de bad.", "Today is worse than yesterday.", "Hoje está pior do que ontem."],
  ["As tall as", "Tão alto como", "Igualdade: as mais adjetivo mais as.", "She is as tall as her mother.", "Ela é tão alta como a mãe."],
  ["Not as big as", "Não tão grande como", "Com not, dizes que uma coisa é menos do que a outra.", "My house is not as big as your house.", "A minha casa não é tão grande como a tua."],
 ], [["My car is not as fast as your car", "O meu carro não é tão rápido como o teu carro", "en-pt"], ["Tea is better than coffee", "O chá é melhor do que o café", "pt-en"]]),
 l("9.6", "O maior, o melhor: superlativos", "🏆", "Para dizer que algo está acima de todos, os adjetivos curtos ganham est e os compridos levam most. Antes vem sempre the.", [
  ["The biggest", "O maior", "Big dobra o g e ganha est.", "This is the biggest city.", "Esta é a maior cidade."],
  ["The most beautiful", "O mais bonito", "Adjetivo comprido: the most.", "It is the most beautiful beach.", "É a praia mais bonita."],
  ["The best", "O melhor", "Superlativo de good.", "She is the best teacher.", "Ela é a melhor professora."],
  ["The worst", "O pior", "Superlativo de bad.", "It was the worst day.", "Foi o pior dia."],
  ["The cheapest", "O mais barato", "Cheap mais est.", "I want the cheapest phone.", "Eu quero o telefone mais barato."],
 ], [["This is the best food in the city", "Esta é a melhor comida da cidade", "en-pt"], ["He is the tallest in my family", "Ele é o mais alto da minha família", "pt-en"]]),
 l("9.7", "Much, many, a lot of e a little", "🧮", "Coisas que se contam uma a uma usam many. Coisas que não se contam, como água e dinheiro, usam much. A lot of serve para as duas.", [
  ["Many books", "Muitos livros", "Books contam-se: many."],
  ["Much water", "Muita água", "Water não se conta: much. Usa-se sobretudo em perguntas e negativas."],
  ["A lot of money", "Muito dinheiro", "A lot of serve para contáveis e incontáveis, em frases afirmativas."],
  ["A little sugar", "Um pouco de açúcar", "A little usa-se com o que não se conta."],
  ["I don't have much time", "Eu não tenho muito tempo", "Time não se conta: much."],
 ], [["I have a lot of friends", "Eu tenho muitos amigos", "en-pt"], ["There are many houses here", "Há muitas casas aqui", "pt-en"]]),
 l("9.8", "Every, each, all e none", "🧺", "Quatro palavras para falar do grupo inteiro ou de nenhum.", [
  ["Every day", "Todos os dias", "Every vê o grupo inteiro e usa-se com singular: every day, every student."],
  ["Each student", "Cada aluno", "Each olha para um de cada vez."],
  ["All the students", "Todos os alunos", "All usa-se com plural."],
  ["None of them", "Nenhum deles", "None é zero no grupo."],
 ], [["All the students are here", "Todos os alunos estão aqui", "en-pt"], ["None of them came", "Nenhum deles veio", "pt-en"]]),
 l("9.9", "Mine, yours, his, hers, ours, theirs", "🫴", "Estes pronomes substituem o possessivo mais a coisa. Em vez de my book, dizes mine.", [
  ["It's mine", "É meu", "Mine substitui my mais a coisa."],
  ["It's yours", "É teu", "Yours substitui your mais a coisa. Sem apóstrofo."],
  ["It's his", "É dele", "His é igual ao possessivo que já conheces."],
  ["It's hers", "É dela", "Hers substitui her mais a coisa."],
  ["It's ours", "É nosso", "Ours substitui our mais a coisa."],
  ["It's theirs", "É deles", "Theirs substitui their mais a coisa."],
 ], [["This book is mine", "Este livro é meu", "en-pt"], ["Is this phone yours?", "Este telefone é teu?", "pt-en"]]),
 l("9.10", "Myself, yourself e os outros", "🪞", "Usam-se quando a ação volta para a própria pessoa, ou para dizer que alguém fez algo sozinho.", [
  ["Myself", "Eu mesmo", "Para I.", "I cooked it myself.", "Eu mesmo cozinhei."],
  ["Yourself", "Tu mesmo", "Para you, uma pessoa.", "Help yourself.", "Serve-te."],
  ["Himself", "Ele mesmo", "Para he. Nunca hisself.", "He hurt himself.", "Ele magoou-se."],
  ["Herself", "Ela mesma", "Para she.", "She made it herself.", "Ela mesma o fez."],
  ["Itself", "Ele próprio", "Para coisas e animais.", "The door opens by itself.", "A porta abre-se sozinha."],
 ], [["I made dinner myself", "Eu mesmo fiz o jantar", "en-pt"], ["She hurt herself", "Ela magoou-se", "pt-en"]]),
 l("9.11", "Ourselves, yourselves, themselves", "🪞", "No plural, self passa a selves.", [
  ["Ourselves", "Nós mesmos", "Para we.", "We did it ourselves.", "Nós mesmos o fizemos."],
  ["Yourselves", "Vocês mesmos", "Para you, várias pessoas.", "Help yourselves.", "Sirvam-se."],
  ["Themselves", "Eles mesmos", "Para they. Nunca theirselves.", "They built the house themselves.", "Eles mesmos construíram a casa."],
 ], [["We cooked the food ourselves", "Nós mesmos cozinhámos a comida", "en-pt"], ["They did it themselves", "Eles mesmos o fizeram", "pt-en"]]),
 l("9.12", "Would like e would you like", "🍽️", "Já usas I'd like como frase pronta. I'd é I would. Would like é uma forma educada de want.", [
  ["I would like some water", "Eu queria um pouco de água", "Forma educada de pedir."],
  ["I'd like to go", "Eu gostava de ir", "Antes de um verbo, usa to: I'd like to go."],
  ["Would you like some tea?", "Queres um pouco de chá?", "Forma educada de oferecer."],
  ["Yes, please", "Sim, por favor", "Para aceitar."],
  ["No, thank you", "Não, obrigado", "Para recusar com educação."],
 ], [["Would you like some coffee? Yes, please", "Queres um pouco de café? Sim, por favor", "en-pt"], ["I'd like to visit your city", "Eu gostava de visitar a tua cidade", "pt-en"]]),
 l("9.13", "Situação real: convites e telefone", "📞", "Vais convidar, aceitar, recusar com simpatia e pedir que te liguem de volta.", [
  ["Would you like to come?", "Queres vir?", "Convite educado."],
  ["Sounds great!", "Parece ótimo!", "Para aceitar com entusiasmo."],
  ["Maybe another time", "Talvez noutra altura", "Para recusar sem fechar a porta."],
  ["Call me back", "Liga-me de volta", "Back aqui é de volta, como na 6ª Classe."],
  ["I'm sorry, I can't", "Desculpa, não posso", "Recusa simples e educada."],
 ], [["Would you like to come? Sounds great!", "Queres vir? Parece ótimo!", "en-pt"], ["I'm sorry, I can't. Maybe another time", "Desculpa, não posso. Talvez noutra altura", "pt-en"]]),
 l("9.14", "Dar opiniões", "💭", "Vais dizer o que pensas e concordar ou discordar com respeito.", [
  ["I think it is good", "Eu acho que é bom", "I think abre uma opinião."],
  ["In my opinion", "Na minha opinião", "Forma mais cuidada de começar uma opinião."],
  ["I agree", "Eu concordo", "Atenção: não se diz I am agree."],
  ["I don't agree", "Eu não concordo", "Também podes dizer I disagree."],
  ["What do you think?", "O que achas?", "Para pedir a opinião do outro."],
 ], [["In my opinion, this is the best", "Na minha opinião, este é o melhor", "en-pt"], ["I agree with you", "Eu concordo contigo", "pt-en"]]),
 l("9.15", "Conversa final: combinar um encontro", "💬", "Vais juntar planos, convites e comparações para combinar um encontro.", [
  ["What are you doing on Saturday?", "O que vais fazer no sábado?", "Abre a conversa antes do convite."],
  ["Would you like to have lunch?", "Queres almoçar?", "Have lunch é almoçar."],
  ["Where are we going to meet?", "Onde nos vamos encontrar?", "Going to para o plano."],
  ["This restaurant is cheaper", "Este restaurante é mais barato", "Comparação para escolher o lugar."],
  ["I'll see you at noon", "Vejo-te ao meio-dia", "Will para a promessa final."],
 ], [["Would you like to have lunch on Saturday?", "Queres almoçar no sábado?", "en-pt"], ["I'll see you at noon", "Vejo-te ao meio-dia", "pt-en"]]),
] };
