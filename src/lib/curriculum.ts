import type { Level, Topic, Word } from "./content";
import { NEW_LEVELS } from "./lessons";

const w = (id: string, en: string, pt: string, br?: string, alt?: string[], note?: string): Word => ({ id, en, pt, br, alt, note });
const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const v = (en: string, pt: string, br?: string, alt?: string[], note?: string): Word => w(slug(en), en, pt, br, alt, note);
const n = (en: string, pt: string, note: string): Word => v(en, pt, undefined, undefined, note);
const t = (id: string, title: string, emoji: string, words: Word[], homework?: string): Topic => {
  const topic: Topic = homework ? { id, title, emoji, words, homework } : { id, title, emoji, words };
  const combos = COMBOS[id];
  return combos ? { ...topic, combos } : topic;
};
/** Combined phrase from expressions already learned (this topic or earlier ones). */
const c = (en: string, pt: string, br: string, alt: string[] = []): Word => ({ ...v(en, pt, br, alt), id: `combo-${slug(en)}`, combo: true });

/** Connected phrases per topic: join what the learner already knows into everyday sentences. */
export const COMBOS: Record<string, Word[]> = {
  "1.1": [
    c("Hello, how are you?", "Olá, como está?", "Olá, como vai você?", ["ola como esta", "oi como esta", "ola como estas", "oi como vai"]),
    c("Good morning! I'm good, and you?", "Bom dia! Estou bem, e você?", "Bom dia! Estou bem, e você?", ["bom dia estou bem e tu"]),
  ],
  "1.2": [
    c("Good evening! How are you?", "Boa noite! Como está?", "Boa noite! Como vai você?", ["boa noite como estas"]),
    c("I'm good too. See you later", "Também estou bem. Até mais tarde", "Também estou bem. Até mais tarde", ["tambem estou bem ate logo"]),
  ],
  "1.3": [
    c("My name is Ana, and you?", "O meu nome é Ana, e você?", "Meu nome é Ana, e você?", ["meu nome e ana e voce", "meu nome e ana e tu"]),
    c("I live in Maputo. Nice to meet you", "Moro em Maputo. Prazer em conhecê-lo", "Moro em Maputo. Prazer em conhecê-lo", ["moro em maputo prazer em conhecer"]),
  ],



  // Later levels use only pieces taught in this same topic, including for learners who start at a higher level.
  "2.1": [
    c("Help! Call an ambulance", "Socorro! Chame uma ambulância", "Socorro! Chame uma ambulância"),
    c("I don't understand. Where is the bathroom?", "Não entendo. Onde fica a casa de banho?", "Não entendo. Onde fica o banheiro?"),
  ],
  "2.2": [
    c("I would like rice, please", "Eu queria arroz, por favor", "Eu gostaria de arroz, por favor", ["quero arroz por favor"]),
    c("It is delicious. The bill, please", "Está delicioso. A conta, por favor", "Está delicioso. A conta, por favor"),
  ],
  "2.3": [
    c("It is too expensive. Is there a discount?", "É muito caro. Tem desconto?", "É muito caro. Tem desconto?"),
    c("Can I pay by card? A receipt, please", "Posso pagar com cartão? Um recibo, por favor", "Posso pagar com cartão? Um recibo, por favor"),
  ],
  "2.4": [
    c("Go straight ahead. Turn left", "Segue em frente. Vira à esquerda", "Siga em frente. Vire à esquerda"),
    c("I am lost. Is it near here?", "Estou perdido. É perto daqui?", "Estou perdido. É perto daqui?", ["estou perdida e perto daqui"]),
  ],
  "2.5": [
    c("I have a reservation for two nights", "Tenho uma reserva por duas noites", "Tenho uma reserva por duas noites"),
    c("I would like to check in. The room key, please", "Queria fazer o check-in. A chave do quarto, por favor", "Gostaria de fazer check-in. A chave do quarto, por favor"),
  ],
  "2.6": [
    c("A ticket to Beira. How long does it take?", "Um bilhete para a Beira. Quanto tempo demora?", "Uma passagem para Beira. Quanto tempo demora?"),
    c("The bus is late. Where is the bus stop?", "O machimbombo está atrasado. Onde é a paragem?", "O ônibus está atrasado. Onde é o ponto de ônibus?"),
  ],
  "3.1": [
    c("I wake up early. I make breakfast", "Acordo cedo. Preparo o pequeno-almoço", "Acordo cedo. Preparo o café da manhã"),
    c("I take a shower. I leave home at seven", "Tomo banho. Saio de casa às sete", "Tomo banho. Saio de casa às sete"),
  ],
  "3.2": [
    c("I have a meeting in an office", "Tenho uma reunião num escritório", "Tenho uma reunião em um escritório"),
    c("I need a break. I finish work at five", "Preciso de uma pausa. Saio do trabalho às cinco", "Preciso de uma pausa. Termino o trabalho às cinco"),
  ],
  "3.3": [
    c("I am hungry. I need a recipe", "Estou com fome. Preciso de uma receita", "Estou com fome. Preciso de uma receita"),
    c("Fry the onion. Boil the water", "Frita a cebola. Ferve a água", "Frite a cebola. Ferva a água"),
  ],
  "3.4": [
    c("I feel sick. I need a doctor", "Sinto-me mal. Preciso de um médico", "Estou me sentindo mal. Preciso de um médico"),
    c("I have a headache. I have an appointment", "Tenho dor de cabeça. Tenho uma consulta", "Estou com dor de cabeça. Tenho uma consulta"),
  ],
  "3.5": [
    c("It is sunny today. It is very hot", "Hoje está sol. Está muito calor", "Hoje está ensolarado. Está muito quente"),
    c("It is raining. It is cold outside", "Está a chover. Está frio lá fora", "Está chovendo. Está frio lá fora"),
  ],
  "3.6": [
    c("I am married. I have two children", "Sou casado. Tenho dois filhos", "Sou casado. Tenho dois filhos", ["sou casada tenho dois filhos"]),
    c("This is my sister. My parents live nearby", "Esta é a minha irmã. Os meus pais moram perto", "Esta é a minha irmã. Meus pais moram perto"),
  ],
  "4.1": [
    c("Yesterday morning, I went to the market", "Ontem de manhã, fui ao mercado", "Ontem de manhã, fui ao mercado"),
    c("I saw my friend last night", "Vi o meu amigo ontem à noite", "Vi meu amigo ontem à noite"),
  ],
  "4.2": [
    c("We went out for dinner. We had a lot of fun", "Saímos para jantar. Divertimo-nos muito", "Saímos para jantar. Nós nos divertimos muito"),
    c("I visited my family. It was amazing", "Visitei a minha família. Foi incrível", "Visitei minha família. Foi incrível"),
  ],
  "4.3": [
    c("I am going to travel next week", "Vou viajar na próxima semana", "Vou viajar na próxima semana"),
    c("I am planning a party tomorrow afternoon", "Estou a planear uma festa amanhã à tarde", "Estou planejando uma festa amanhã à tarde"),
  ],
  "4.4": [
    c("First of all, we left. Finally, we arrived", "Antes de mais, fomos embora. Finalmente, chegámos", "Primeiro de tudo, fomos embora. Finalmente, chegamos"),
    c("After that, it started to rain", "Depois disso, começou a chover", "Depois disso, começou a chover"),
  ],
  "4.5": [
    c("I was surprised. I am proud of you", "Fiquei surpreendido. Tenho orgulho em ti", "Fiquei surpreso. Tenho orgulho de você"),
    c("This is boring. I feel tired", "Isto é aborrecido. Sinto-me cansado", "Isso é chato. Estou me sentindo cansado"),
  ],
  "4.6": [
    c("Have you ever been there? I went there once", "Já estiveste lá? Fui lá uma vez", "Você já esteve lá? Fui lá uma vez"),
    c("I have seen this before. I have never tried it", "Já vi isto antes. Nunca experimentei", "Já vi isso antes. Eu nunca experimentei"),
  ],
  "5.1": [
    c("Really? Tell me more", "A sério? Conta-me mais", "Sério? Me conte mais"),
    c("I see. That makes sense", "Percebo. Isso faz sentido", "Entendi. Isso faz sentido"),
  ],
  "5.2": [
    c("I did not catch that. Could you repeat that?", "Não percebi isso. Podes repetir?", "Não entendi isso. Você poderia repetir?"),
    c("Could you speak more slowly? Say that again, please", "Podes falar mais devagar? Repete isso, por favor", "Você pode falar mais devagar? Diga isso de novo, por favor"),
  ],
  "5.3": [
    c("In my opinion, it is good", "Na minha opinião, é bom", "Na minha opinião, é bom"),
    c("Maybe you are right. I agree with you", "Talvez tenhas razão. Concordo contigo", "Talvez você tenha razão. Concordo com você"),
  ],
  "5.4": [
    c("Sounds great! What time should we meet?", "Parece ótimo! A que horas nos encontramos?", "Parece ótimo! A que horas devemos nos encontrar?"),
    c("I would love to come", "Adorava vir", "Eu adoraria vir"),
  ],
  "5.5": [
    c("This is Ana speaking. Can I leave a message?", "Aqui fala a Ana. Posso deixar uma mensagem?", "Aqui é a Ana. Posso deixar uma mensagem?"),
    c("The signal is bad. Please call me back", "O sinal está mau. Liga-me de volta, por favor", "O sinal está ruim. Me ligue de volta, por favor"),
  ],
  "5.6": [
    c("It is not working. Can you help me?", "Não está a funcionar. Podes ajudar-me?", "Não está funcionando. Você pode me ajudar?"),
    c("Do not worry. We sorted it out", "Não te preocupes. Resolvemos o problema", "Não se preocupe. Resolvemos o problema"),
  ],
  "6.1": [
    c("My flight is delayed. I have a connecting flight", "O meu voo está atrasado. Tenho um voo de ligação", "Meu voo está atrasado. Tenho um voo de conexão"),
    c("I am going through customs. Here is my boarding pass", "Vou passar pela alfândega. Aqui está o meu cartão de embarque", "Vou passar pela alfândega. Aqui está meu cartão de embarque"),
  ],
  "6.2": [
    c("I want to open an account. Is there a service charge?", "Quero abrir uma conta. Existe uma taxa de serviço?", "Quero abrir uma conta. Tem taxa de serviço?"),
    c("I forgot my password. I need customer service", "Esqueci-me da minha senha. Preciso do apoio ao cliente", "Esqueci minha senha. Preciso do atendimento ao cliente"),
  ],
  "6.3": [
    c("I want to apply for this job. I have experience in sales", "Quero candidatar-me a este emprego. Tenho experiência em vendas", "Quero me candidatar a esta vaga. Tenho experiência em vendas"),
    c("I have an interview tomorrow. What is the salary range?", "Tenho uma entrevista amanhã. Qual é a faixa salarial?", "Tenho uma entrevista amanhã. Qual é a faixa salarial?"),
  ],
  "6.4": [
    c("Let me summarize the main reason", "Deixa-me resumir a principal razão", "Deixe-me resumir a principal razão"),
    c("Let me summarize the result in other words", "Deixa-me resumir o resultado por outras palavras", "Deixe-me resumir o resultado em outras palavras"),
  ],
  "6.5": [
    c("If I were you, I would avoid that", "Se eu fosse tu, eu evitaria isso", "Se eu fosse você, eu evitaria isso"),
    c("Why don't we try it? It is worth trying", "Porque não experimentamos? Vale a pena tentar", "Por que não tentamos? Vale a pena tentar"),
  ],
  "6.6": [
    c("According to the report, prices are increasing", "Segundo o relatório, os preços estão a subir", "De acordo com o relatório, os preços estão aumentando"),
    c("Sales have decreased. This is a serious issue", "As vendas diminuíram. Este é um assunto sério", "As vendas diminuíram. Esta é uma questão séria"),
  ],
  "7.1": [
    c("I trust you. You can count on me", "Confio em ti. Podes contar comigo", "Confio em você. Você pode contar comigo"),
    c("We get along well. Let's keep in touch", "Damo-nos bem. Vamos manter o contacto", "Nós nos damos bem. Vamos manter contato"),
  ],
  "7.2": [
    c("We need to be honest. There is no reason to be jealous", "Precisamos de ser honestos. Não há razão para ter ciúmes", "Precisamos ser honestos. Não há motivo para ciúme"),
    c("I fell in love. She supports my decisions", "Apaixonei-me. Ela apoia as minhas decisões", "Eu me apaixonei. Ela apoia minhas decisões"),
  ],
  "7.3": [
    c("I apologize for that. It was a misunderstanding", "Peço desculpa por isso. Foi um mal-entendido", "Peço desculpas por isso. Foi um mal-entendido"),
    c("Let's calm down. We can work things out", "Vamos acalmar-nos. Podemos resolver as coisas", "Vamos nos acalmar. Podemos resolver as coisas"),
  ],
  "7.4": [
    c("I gave up sugar. I am getting used to it", "Deixei o açúcar. Estou a habituar-me", "Parei de consumir açúcar. Estou me acostumando"),
    c("I am cutting down on coffee. I tried over and over", "Estou a reduzir o café. Tentei vezes sem conta", "Estou diminuindo o café. Tentei várias vezes"),
  ],
  "7.5": [
    c("I cannot afford it. I am saving up for a trip", "Não tenho dinheiro para isso. Estou a poupar para uma viagem", "Não posso pagar por isso. Estou juntando dinheiro para uma viagem"),
    c("Let's split the bill. Do not waste your money", "Vamos dividir a conta. Não desperdices o teu dinheiro", "Vamos dividir a conta. Não desperdice seu dinheiro"),
  ],
  "7.6": [
    c("The rent is too high. I will call the landlord", "A renda é muito alta. Vou ligar ao senhorio", "O aluguel é muito alto. Vou ligar para o proprietário"),
    c("We moved in last week. This neighborhood is quiet", "Mudámo-nos na semana passada. Este bairro é tranquilo", "Nós nos mudamos na semana passada. Este bairro é tranquilo"),
  ],
  "8.1": [
    c("We came up with a plan. Do not put it off", "Arranjámos um plano. Não adies isso", "Criamos um plano. Não adie isso"),
    c("We need to figure it out. I can deal with it", "Precisamos de descobrir isso. Eu consigo tratar disso", "Precisamos descobrir isso. Eu consigo lidar com isso"),
  ],
  "8.2": [
    c("To be honest, I agree", "Para ser sincero, concordo", "Para ser sincero, eu concordo", ["para ser sincera concordo"]),
    c("By the way, what happened?", "A propósito, o que aconteceu?", "A propósito, o que aconteceu?"),
  ],
  "8.3": [
    c("What a great idea! I pretty much agree", "Que ótima ideia! Concordo praticamente", "Que ótima ideia! Eu concordo praticamente"),
    c("No way! It is kind of difficult", "Nem pensar! É meio difícil", "Não acredito! É meio difícil"),
  ],
  "8.4": [
    c("Although it is difficult, we should wait", "Embora seja difícil, devemos esperar", "Embora seja difícil, devemos esperar"),
    c("On the one hand, there is a problem; therefore, we should wait", "Por um lado, há um problema; portanto, devemos esperar", "Por um lado, há um problema; portanto, devemos esperar"),
  ],
  "8.5": [
    c("I can make you an offer. I have one condition", "Posso fazer-te uma oferta. Tenho uma condição", "Posso fazer uma oferta para você. Tenho uma condição"),
    c("That sounds fair. We reached an agreement", "Isso parece justo. Chegámos a um acordo", "Isso parece justo. Chegamos a um acordo"),
  ],
  "8.6": [
    c("Let's get started. Let's go over the details", "Vamos começar. Vamos rever os detalhes", "Vamos começar. Vamos revisar os detalhes"),
    c("To sum up, thank you for your attention", "Em resumo, obrigado pela vossa atenção", "Para resumir, obrigado pela atenção de vocês"),
  ],
  "9.1": [
    c("What is going on? We have got company", "O que está a acontecer? Temos visitas", "O que está acontecendo? Temos visitas"),
    c("You are kidding! It is not what it looks like", "Estás a brincar! Não é o que parece", "Você está de brincadeira! Não é o que parece"),
  ],
  "9.2": [
    c("I am gonna leave. Do you wanna come?", "Eu vou embora. Queres vir?", "Eu vou embora. Você quer vir?"),
    c("It is kinda late. I gotta go", "Está meio tarde. Tenho de ir", "Está meio tarde. Tenho que ir"),
  ],
  "9.3": [
    c("We are on the same page. Let's hit the road", "Estamos de acordo. Vamos pôr-nos a caminho", "Estamos de acordo. Vamos pegar a estrada"),
    c("It is a piece of cake. Break a leg!", "É muito fácil. Boa sorte!", "É muito fácil. Boa sorte!"),
  ],
  "9.4": [
    c("My bad. It is no big deal", "Foi erro meu. Não é nada de especial", "Foi erro meu. Não é nada demais"),
    c("For real? That was awesome", "A sério? Aquilo foi fantástico", "Sério? Aquilo foi incrível"),
  ],
  "9.5": [
    c("It is a very intense story. The acting was stunning", "É uma história muito intensa. A representação foi impressionante", "É uma história muito intensa. A atuação foi impressionante"),
    c("This scene is creepy. That moment was awkward", "Esta cena é arrepiante. Aquele momento foi embaraçoso", "Esta cena é assustadora. Aquele momento foi constrangedor"),
  ],
  "9.6": [
    c("I watched the whole season. It is based on a true story", "Vi a temporada inteira. Baseia-se numa história real", "Assisti à temporada inteira. É baseado em uma história real"),
    c("This is my favorite scene. Do not spoil the ending", "Esta é a minha cena favorita. Não estragues o final", "Esta é a minha cena favorita. Não estrague o final"),
  ],
  "10.1": [
    c("I am just kidding. It is an inside joke", "Estou só a brincar. É uma piada interna", "Estou só brincando. É uma piada interna"),
    c("Very funny. You got me", "Muita graça. Apanhaste-me", "Muito engraçado. Você me pegou"),
  ],
  "10.2": [
    c("She speaks really fast. Can you rewind that part?", "Ela fala muito depressa. Podes retroceder essa parte?", "Ela fala muito rápido. Você pode voltar essa parte?"),
    c("He is mumbling. Turn on the subtitles", "Ele está a resmungar. Liga as legendas", "Ele está murmurando. Ative as legendas"),
  ],
  "10.3": [
    c("From my point of view, we have a lot in common", "Do meu ponto de vista, temos muito em comum", "Do meu ponto de vista, temos muito em comum"),
    c("We have different values. I respect your beliefs", "Temos valores diferentes. Respeito as tuas crenças", "Temos valores diferentes. Respeito suas crenças"),
  ],
  "10.4": [
    c("Looking back, I understand. It was an unforgettable day", "Olhando para trás, eu compreendo. Foi um dia inesquecível", "Olhando para trás, eu entendo. Foi um dia inesquecível"),
    c("It happened out of the blue. You had to be there", "Aconteceu do nada. Tinhas de lá estar para perceber", "Aconteceu do nada. Você precisava estar lá para entender"),
  ],
  "10.5": [
    c("Let me introduce myself. I feel confident speaking", "Deixa-me apresentar-me. Sinto-me confiante a falar", "Deixe-me me apresentar. Me sinto confiante falando"),
    c("I can think on my feet. I can handle the questions", "Consigo improvisar. Consigo responder às perguntas", "Consigo pensar rápido. Consigo lidar com as perguntas"),
  ],
  "10.6": [
    c("Let's get down to business. We are in this together", "Vamos ao que interessa. Estamos juntos nisto", "Vamos ao que interessa. Estamos juntos nisso"),
    c("It is up to you. I am on my way", "A decisão é tua. Estou a caminho", "A decisão é sua. Estou a caminho"),
  ],
};

/** A voz-first path: useful chunks first, then natural conversation and real-world listening. */
const OLD_LEVELS: Level[] = [
  {
    n: 1,
    stage: "A0 · Começo",
    title: "Primeiros contactos",
    goal: "Cumprimentar, apresentar-se e usar as primeiras frases sem medo.",
    topics: [
      t("1.1", "Cumprimentos", "👋", [
        w("g1-hello", "Hello", "Olá", "Olá", ["ola", "oi"], "Hello é o cumprimento cuidado: serve para qualquer pessoa."),
        w("g1-hi", "Hi", "Oi", "Oi", ["oi", "ola"], "Hi é o cumprimento descontraído, para amigos e família."),
        w("g1-howareyou", "How are you?", "Como está? Como estás?", "Como está? Como vai você?", ["como esta", "como estas", "como vai", "como vai voce", "tudo bem"], "Pergunta-se depois do cumprimento, para saber como a pessoa está."),
        w("g1-imgoodandyou", "I'm good, and you?", "Estou bem, e você? E tu?", "Estou bem, e você?", ["estou bem e voce", "estou bem e tu", "to bem e voce", "bem e voce"], "Respondes que estás bem e devolves a pergunta."),
        w("g1-imgoodtoo", "I'm good too", "Também estou bem", "Também estou bem", ["tambem estou bem", "eu tambem estou bem", "estou bem tambem"], "Responde quem já te perguntou: também está bem."),
        w("g1-goodmorning", "Good morning", "Bom dia", "Bom dia", ["bom dia"], "Até ao meio-dia."),
        w("g1-goodafternoon", "Good afternoon", "Boa tarde", "Boa tarde", ["boa tarde"], "Do meio-dia até ao fim da tarde."),
        w("g1-goodevening", "Good evening", "Boa noite (ao chegar)", "Boa noite (ao chegar)", ["boa noite"], "Good evening é o boa noite de quem chega ou cumprimenta à noite."),
      ], "TPC de hoje: cumprimenta três pessoas com Hello ou Good morning, pergunta How are you? e responde I'm good, and you?"),
      t("1.2", "Despedida", "👋", [
        w("g1-bye", "Goodbye", "Tchau, adeus", "Tchau, adeus", ["tchau", "xau", "adeus", "bye", "goodbye"], "Goodbye serve para tchau e para adeus."),
        w("g1-seeyoulater", "See you later", "Até mais tarde", "Até mais tarde", ["ate mais tarde", "ate logo", "ate mais"], "Para quem vais voltar a ver."),
        w("g1-goodnight", "Good night", "Boa noite (ao despedir-se)", "Boa noite (ao se despedir)", ["boa noite"], "Good night é o boa noite de despedida ou antes de dormir."),
      ]),
      t("1.3", "Apresentar-se", "🤝", [
        w("g1-myname", "My name is", "O meu nome é", "Meu nome é", ["meu nome e", "o meu nome e", "chamo me", "me chamo"], "Depois de My name is, dizes o teu nome."),
        w("g1-yourname", "What is your name?", "Qual é o teu nome? Qual é o seu nome?", "Qual é o seu nome?", ["qual e o teu nome", "qual e o seu nome", "como te chamas", "como se chama"]),
        w("g1-andyou", "And you?", "E você? E tu?", "E você?", ["e voce", "e tu"], "Encaixa no fim: I'm good, and you? · My name is Ana, and you?"),
        w("g1-wherelive", "Where do you live?", "Onde mora? Onde moras?", "Onde você mora?", ["onde mora", "onde moras", "onde voce mora", "onde vives"]),
        w("g1-ilivein", "I live in", "Eu moro em", "Eu moro em", ["moro em", "eu moro em", "vivo em"], "Depois dizes a cidade: I live in Maputo."),
        w("g1-nicetomeet", "Nice to meet you", "Prazer em conhecê-lo", "Prazer em conhecê-lo", ["prazer em conhece lo", "prazer em conhecelo", "prazer em conhecer", "prazer em conhece la", "prazer"]),
      ]),
      t("1.4", "Responder: sim, não, talvez", "✅", [
        w("g1-yes", "Yes", "Sim", "Sim", ["sim"]),
        w("g1-no", "No", "Não", "Não", ["nao"]),
        w("g1-maybe", "Maybe", "Talvez", "Talvez", ["talvez"]),
        w("g1-okay", "Okay", "Está bem, ok", "Tá bom, ok", ["esta bem", "ta bem", "ta bom", "ok", "okay"]),
        w("g1-ofcourse", "Of course", "Claro que sim", "Claro que sim", ["claro que sim", "claro"]),
      ]),
      t("1.5", "Ser educado", "🙏", [
        w("g1-thankyou", "Thank you", "Obrigado, obrigada", "Obrigado, obrigada", ["obrigado", "obrigada"]),
        w("g1-welcome", "You're welcome", "De nada", "De nada", ["de nada"]),
        w("g1-please", "Please", "Por favor", "Por favor", ["por favor"]),
        w("g1-sorry", "Sorry", "Desculpa, desculpe", "Desculpa, desculpe", ["desculpa", "desculpe", "perdao"]),
        w("g1-excuseme", "Excuse me", "Com licença", "Com licença", ["com licenca", "licenca"]),
      ]),
      t("1.6", "Algumas respostas", "💬", [
        w("g1-dontunderstand", "I don't understand", "Não entendo", "Não entendo", ["nao entendo", "nao percebo", "eu nao entendo"]),
        w("g1-repeat", "Can you repeat?", "Pode repetir? Podes repetir?", "Pode repetir?", ["pode repetir", "podes repetir", "repete"]),
        w("g1-dontknow", "I don't know", "Não sei", "Não sei", ["nao sei", "eu nao sei"]),
        w("g1-helpme", "Help me, please", "Ajuda-me, por favor", "Me ajuda, por favor", ["ajuda me por favor", "ajude me por favor", "me ajuda por favor", "ajuda me"]),
        w("g1-iknow", "I know", "Eu sei", "Eu sei", ["eu sei", "sei"]),
        w("g1-iunderstand", "I understand", "Eu entendo", "Eu entendo", ["eu entendo", "entendo", "eu percebo"]),
      ]),
      t("1.7", "Pronomes pessoais", "🙋", [
        w("g1-i", "I", "Eu", "Eu", ["eu"]),
        w("g1-you", "You", "Tu, você", "Você, tu", ["tu", "voce"], "Na 1ª classe, you é só uma pessoa: tu ou você."),
        w("g1-he", "He", "Ele", "Ele", ["ele"]),
        w("g1-she", "She", "Ela", "Ela", ["ela"]),
        w("g1-it", "It", "Isto, ele, ela (objetos e animais)", "Isso, ele, ela (objetos e animais)", ["isto", "isso", "ele", "ela"], "It usa-se para objetos e animais, nunca para pessoas."),
      ]),
      t("1.8", "Ser, estar e ter", "🧩", [
        w("g1-iam", "I am", "Eu sou, eu estou", "Eu sou, eu estou", ["eu sou", "eu estou", "sou", "estou"], "I am serve para ser e para estar."),
        w("g1-youare", "You are", "Tu és ou estás, você é ou está", "Você é ou está", ["tu es", "tu estas", "voce e", "voce esta", "es", "estas"]),
        w("g1-heis", "He, she, it is", "Ele, ela, isto é ou está", "Ele, ela, isso é ou está", ["ele e", "ela e", "ele esta", "ela esta", "e", "esta"], "Com he, she e it, o verbo fica is."),
        w("g1-ihave", "I have", "Eu tenho", "Eu tenho", ["eu tenho", "tenho"]),
        w("g1-youhave", "You have", "Tu tens, você tem", "Você tem, tu tens", ["tu tens", "voce tem", "tens", "tem"]),
        w("g1-hehas", "He, she, it has", "Ele, ela, isto tem", "Ele, ela, isso tem", ["ele tem", "ela tem", "tem"], "Com he, she e it, have muda para has."),
      ]),
      t("1.9", "Objetos", "📱", [
        w("g1-phone", "Phone", "Telefone, telemóvel", "Telefone, celular", ["telefone", "telemovel", "celular"]),
        w("g1-water", "Water", "Água", "Água", ["agua"]),
        w("g1-car", "Car", "Carro", "Carro", ["carro"]),
        w("g1-bed", "Bed", "Cama", "Cama", ["cama"]),
        w("g1-table", "Table", "Mesa", "Mesa", ["mesa"]),
      ]),
      t("1.10", "Isto e aquilo", "👉", [
        w("g1-this", "This", "Isto, este, esta", "Isto, este, esta", ["isto", "este", "esta", "isso", "esse", "essa"], "This aponta para o que está perto de ti."),
        w("g1-that", "That", "Aquilo, aquele, aquela", "Aquilo, aquele, aquela", ["aquilo", "aquele", "aquela"], "That aponta para o que está longe."),
      ]),
    ],
  },
  {
    n: 2,
    stage: "A1 · Sobrevivência",
    title: "Sair e resolver",
    goal: "Pedir ajuda, comer, comprar, deslocar-se e hospedar-se em inglês.",
    topics: [
      t("2.1", "Emergências", "🆘", [
        w("water", "Water", "Água"),
        w("help", "Help!", "Socorro!", "Socorro!", ["ajuda"]),
        w("bathroom", "Where is the bathroom?", "Onde fica a casa de banho?", "Onde fica o banheiro?", ["onde e a casa de banho", "onde fica o banheiro", "onde e o banheiro"]),
        w("dontunderstand", "I don't understand", "Não entendo", "Não entendo", ["nao percebo", "nao compreendo"]),
        w("howmuch", "How much?", "Quanto custa?", "Quanto custa?", ["quanto e"]),
        v("Call an ambulance", "Chame uma ambulância", "Chame uma ambulância", ["chama uma ambulancia"]),
      ]),
      t("2.2", "No restaurante", "🍽️", [
        v("The menu, please", "O menu, por favor", "O cardápio, por favor", ["o cardapio por favor"]),
        v("I would like rice", "Eu queria arroz", "Eu gostaria de arroz", ["quero arroz"]),
        v("Without sugar, please", "Sem açúcar, por favor"),
        v("I am vegetarian", "Sou vegetariano", "Sou vegetariano", ["sou vegetariana"]),
        v("The bill, please", "A conta, por favor"),
        v("It is delicious", "Está delicioso", "Está delicioso", ["esta muito bom", "e delicioso"]),
      ]),
      t("2.3", "Compras e preços", "🛍️", [
        v("It is too expensive", "É muito caro", "É muito caro", ["esta muito caro"]),
        v("Is there a discount?", "Tem desconto?", "Tem desconto?", ["existe um desconto"]),
        v("Can I try it on?", "Posso experimentar?"),
        v("I am just looking", "Estou só a ver", "Só estou olhando", ["so estou olhando"]),
        v("Can I pay by card?", "Posso pagar com cartão?"),
        v("A receipt, please", "Um recibo, por favor"),
      ]),
      t("2.4", "Direções", "🗺️", [
        v("Turn left", "Vira à esquerda", "Vire à esquerda", ["vire a esquerda"]),
        v("Turn right", "Vira à direita", "Vire à direita", ["vire a direita"]),
        v("Go straight ahead", "Segue em frente", "Siga em frente", ["siga em frente", "va em frente"]),
        v("Is it near here?", "É perto daqui?", "É perto daqui?", ["fica perto daqui"]),
        v("It is far away", "É longe", "É longe", ["fica longe"]),
        v("I am lost", "Estou perdido", "Estou perdido", ["estou perdida"]),
      ]),
      t("2.5", "No hotel", "🏨", [
        v("I have a reservation", "Tenho uma reserva"),
        v("I would like to check in", "Queria fazer o check-in", "Gostaria de fazer check-in", ["quero fazer check in"]),
        v("The room key, please", "A chave do quarto, por favor"),
        v("For two nights", "Por duas noites", "Por duas noites", ["para duas noites"]),
        v("What time is checkout?", "A que horas é o checkout?", "A que horas é o check-out?", ["a que horas e o check out"]),
        v("Does the room have Wi-Fi?", "O quarto tem Wi-Fi?", "O quarto tem Wi-Fi?", ["tem internet no quarto"]),
      ]),
      t("2.6", "Transportes", "🚌", [
        v("A ticket to Beira", "Um bilhete para a Beira", "Uma passagem para Beira", ["uma passagem para beira"]),
        v("Where is the bus stop?", "Onde é a paragem?", "Onde é o ponto de ônibus?", ["onde fica a paragem", "onde e o ponto de onibus"]),
        v("What is the next stop?", "Qual é a próxima paragem?", "Qual é a próxima parada?", ["qual e a proxima parada"]),
        v("How long does it take?", "Quanto tempo demora?", "Quanto tempo demora?", ["quanto tempo leva"]),
        v("The bus is late", "O machimbombo está atrasado", "O ônibus está atrasado", ["o autocarro esta atrasado", "o onibus esta atrasado"]),
        v("Where is the airport?", "Onde fica o aeroporto?"),
      ]),
    ],
  },
  {
    n: 3,
    stage: "A1 · Dia a dia",
    title: "Rotina e necessidades",
    goal: "Falar da rotina, da saúde, do trabalho, da família e do que acontece à volta.",
    topics: [
      t("3.1", "A minha rotina", "☀️", [
        v("I wake up early", "Acordo cedo"),
        v("I take a shower", "Tomo banho", "Tomo banho", ["tomo um duche", "tomo uma ducha"]),
        v("I make breakfast", "Preparo o pequeno-almoço", "Preparo o café da manhã"),
        v("I leave home at seven", "Saio de casa às sete"),
        v("I come back home", "Volto para casa", "Volto para casa", ["regresso a casa"]),
        v("I go to bed late", "Vou para a cama tarde", "Vou dormir tarde", ["vou dormir tarde"]),
      ]),
      t("3.2", "No trabalho", "💼", [
        v("I work in an office", "Trabalho num escritório", "Trabalho em um escritório"),
        v("I have a meeting", "Tenho uma reunião"),
        v("Today is my day off", "Hoje é a minha folga"),
        v("The deadline is Friday", "O prazo é sexta-feira"),
        v("I need a break", "Preciso de uma pausa", "Preciso de uma pausa", ["preciso descansar"]),
        v("I finish work at five", "Saio do trabalho às cinco", "Termino o trabalho às cinco"),
      ]),
      t("3.3", "Comida e cozinha", "🍳", [
        v("I am hungry", "Estou com fome", "Estou com fome", ["tenho fome"]),
        v("I am thirsty", "Estou com sede", "Estou com sede", ["tenho sede"]),
        v("I need a recipe", "Preciso de uma receita"),
        v("Fry the onion", "Frita a cebola", "Frite a cebola", ["frite a cebola"]),
        v("Boil the water", "Ferve a água", "Ferva a água", ["ferva a agua"]),
        v("It tastes good", "Tem um bom sabor", "Está gostoso", ["e saboroso", "esta gostoso"]),
      ]),
      t("3.4", "Saúde e corpo", "🩺", [
        v("I have a headache", "Tenho dor de cabeça", "Estou com dor de cabeça"),
        v("I feel sick", "Sinto-me mal", "Estou me sentindo mal", ["nao me sinto bem"]),
        v("I need a doctor", "Preciso de um médico", "Preciso de um médico", ["preciso de uma medica"]),
        v("I have an appointment", "Tenho uma consulta", "Tenho uma consulta", ["tenho um compromisso"]),
        v("My back hurts", "Dói-me as costas", "Minhas costas doem", ["estou com dor nas costas"]),
        v("I feel better", "Sinto-me melhor", "Estou me sentindo melhor", ["estou melhor"]),
      ]),
      t("3.5", "Tempo e clima", "🌦️", [
        v("It is sunny today", "Hoje está sol", "Hoje está ensolarado"),
        v("It is raining", "Está a chover", "Está chovendo"),
        v("It is very hot", "Está muito calor", "Está muito quente"),
        v("It is cold outside", "Está frio lá fora"),
        v("The sky is cloudy", "O céu está nublado"),
        v("How is the weather?", "Como está o tempo?", "Como está o clima?"),
      ]),
      t("3.6", "Família e pessoas", "👨‍👩‍👧", [
        v("I am married", "Sou casado", "Sou casado", ["sou casada", "estou casado", "estou casada"]),
        v("I am single", "Sou solteiro", "Sou solteiro", ["sou solteira", "estou solteiro", "estou solteira"]),
        v("I have two children", "Tenho dois filhos"),
        v("My parents live nearby", "Os meus pais moram perto", "Meus pais moram perto"),
        v("This is my sister", "Esta é a minha irmã"),
        v("He is my best friend", "Ele é o meu melhor amigo"),
      ]),
    ],
  },
  {
    n: 4,
    stage: "A2 · Histórias",
    title: "Passado e planos",
    goal: "Contar o que aconteceu, falar de experiências e combinar o que vem a seguir.",
    topics: [
      t("4.1", "Ontem", "🌙", [
        v("Yesterday morning", "Ontem de manhã"),
        v("Last night", "Ontem à noite"),
        v("I went to the market", "Fui ao mercado"),
        v("I worked all day", "Trabalhei o dia todo"),
        v("I saw my friend", "Vi o meu amigo", "Vi meu amigo"),
        v("Did you sleep well?", "Dormiste bem?", "Você dormiu bem?", ["voce dormiu bem"]),
      ]),
      t("4.2", "O fim de semana", "🎈", [
        v("We had a lot of fun", "Divertimo-nos muito", "Nós nos divertimos muito"),
        v("I stayed at home", "Fiquei em casa"),
        v("I visited my family", "Visitei a minha família", "Visitei minha família"),
        v("We went out for dinner", "Saímos para jantar"),
        v("I took many photos", "Tirei muitas fotografias", "Tirei muitas fotos"),
        v("It was amazing", "Foi incrível", "Foi incrível", ["foi incrivel"]),
      ]),
      t("4.3", "Planos", "📝", [
        v("I am going to travel", "Vou viajar"),
        v("We will help you", "Vamos ajudar-te", "Vamos ajudar você", ["vamos te ajudar"]),
        v("Tomorrow afternoon", "Amanhã à tarde"),
        v("Next week", "Na próxima semana", "Na próxima semana", ["proxima semana"]),
        v("I am planning a party", "Estou a planear uma festa", "Estou planejando uma festa"),
        v("Maybe I will go", "Talvez eu vá", "Talvez eu vá", ["talvez eu va"]),
      ]),
      t("4.4", "Contar uma história", "📖", [
        v("First of all", "Antes de mais", "Primeiro de tudo", ["primeiro"]),
        v("Then we left", "Depois fomos embora"),
        v("After that", "Depois disso"),
        v("Suddenly, it started to rain", "De repente, começou a chover"),
        v("Finally, we arrived", "Finalmente, chegámos", "Finalmente, chegamos"),
        v("Guess what happened", "Adivinha o que aconteceu", "Adivinha o que aconteceu"),
      ]),
      t("4.5", "Sentimentos", "💛", [
        v("I am excited", "Estou entusiasmado", "Estou animado", ["estou animada", "estou entusiasmada"]),
        v("I am worried about you", "Estou preocupado contigo", "Estou preocupado com você", ["estou preocupada contigo"]),
        v("I feel tired", "Sinto-me cansado", "Estou me sentindo cansado", ["estou cansado", "estou cansada"]),
        v("I was surprised", "Fiquei surpreendido", "Fiquei surpreso", ["fiquei surpreendida"]),
        v("I am proud of you", "Tenho orgulho em ti", "Tenho orgulho de você", ["estou orgulhoso de voce"]),
        v("This is boring", "Isto é aborrecido", "Isso é chato"),
      ]),
      t("4.6", "Experiências", "🌍", [
        v("Have you ever been there?", "Já estiveste lá?", "Você já esteve lá?", ["voce ja foi la"]),
        v("I have never tried it", "Nunca experimentei", "Eu nunca experimentei"),
        v("I have already eaten", "Já comi"),
        v("I have not finished yet", "Ainda não terminei"),
        v("I went there once", "Fui lá uma vez"),
        v("I have seen this before", "Já vi isto antes", "Já vi isso antes"),
      ]),
    ],
  },
  {
    n: 5,
    stage: "A2 · Interação",
    title: "Conversas sem travar",
    goal: "Manter uma conversa, pedir esclarecimentos, opinar, convidar e resolver problemas.",
    topics: [
      t("5.1", "Manter a conversa", "💬", [
        v("Really?", "A sério?", "Sério?"),
        v("What about you?", "E tu?", "E você?"),
        v("Tell me more", "Conta-me mais", "Me conte mais", ["conte me mais"]),
        v("I see", "Percebo", "Entendi", ["entendi", "compreendo"]),
        v("That makes sense", "Isso faz sentido"),
        v("Exactly!", "Exatamente!", "Exatamente!", ["exato"]),
      ]),
      t("5.2", "Pedir para repetir", "👂", [
        v("Could you repeat that?", "Podes repetir?", "Você poderia repetir?", ["pode repetir"]),
        v("Could you speak more slowly?", "Podes falar mais devagar?", "Você pode falar mais devagar?", ["pode falar mais devagar"]),
        v("What do you mean?", "O que queres dizer?", "O que você quer dizer?", ["o que significa"]),
        v("How do you spell that?", "Como se soletra isso?"),
        v("I did not catch that", "Não percebi isso", "Não entendi isso", ["nao apanhei isso"]),
        v("Say that again, please", "Repete isso, por favor", "Diga isso de novo, por favor", ["diga novamente por favor"]),
      ]),
      t("5.3", "Dar opiniões", "🤔", [
        v("I think it is good", "Acho que é bom"),
        v("In my opinion", "Na minha opinião"),
        v("I agree with you", "Concordo contigo", "Concordo com você"),
        v("I do not agree", "Não concordo"),
        v("Maybe you are right", "Talvez tenhas razão", "Talvez você tenha razão"),
        v("It depends", "Depende"),
      ]),
      t("5.4", "Fazer convites", "🥂", [
        v("Would you like some coffee?", "Queres café?", "Você gostaria de café?", ["quer cafe"]),
        v("Do you want to come?", "Queres vir?", "Você quer vir?", ["quer vir"]),
        v("Sounds great!", "Parece ótimo!", "Parece ótimo!", ["parece otimo"]),
        v("I would love to", "Adorava", "Eu adoraria", ["adoraria"]),
        v("Maybe another time", "Talvez noutra altura", "Talvez outra hora"),
        v("What time should we meet?", "A que horas nos encontramos?", "A que horas devemos nos encontrar?"),
      ]),
      t("5.5", "Telefone e mensagens", "📱", [
        v("This is Ana speaking", "Aqui fala a Ana", "Aqui é a Ana"),
        v("Can I leave a message?", "Posso deixar uma mensagem?"),
        v("Please call me back", "Liga-me de volta, por favor", "Me ligue de volta, por favor", ["me retorne por favor"]),
        v("Send me a text", "Envia-me uma mensagem", "Me mande uma mensagem"),
        v("The signal is bad", "O sinal está mau", "O sinal está ruim"),
        v("Talk to you later", "Falamos mais tarde", "Falo com você mais tarde"),
      ]),
      t("5.6", "Resolver problemas", "🛠️", [
        v("Something is wrong", "Algo está errado", "Algo está errado", ["ha algo errado"]),
        v("It is not working", "Não está a funcionar", "Não está funcionando", ["nao funciona"]),
        v("Can you help me?", "Podes ajudar-me?", "Você pode me ajudar?", ["pode me ajudar"]),
        v("What happened here?", "O que aconteceu aqui?"),
        v("Do not worry", "Não te preocupes", "Não se preocupe", ["nao se preocupe"]),
        v("We sorted it out", "Resolvemos o problema", "Resolvemos o problema", ["nos resolvemos"]),
      ]),
    ],
  },
  {
    n: 6,
    stage: "B1 · Independência",
    title: "Vida sem tradutor",
    goal: "Viajar, usar serviços, participar em entrevistas e explicar ideias com clareza.",
    topics: [
      t("6.1", "Viagens internacionais", "✈️", [
        v("My flight is delayed", "O meu voo está atrasado", "Meu voo está atrasado"),
        v("Here is my boarding pass", "Aqui está o meu cartão de embarque", "Aqui está meu cartão de embarque"),
        v("I lost my luggage", "Perdi a minha bagagem", "Perdi minha bagagem"),
        v("I am going through customs", "Vou passar pela alfândega", "Vou passar pela alfândega"),
        v("I have a connecting flight", "Tenho um voo de ligação", "Tenho um voo de conexão"),
        v("I booked accommodation", "Reservei alojamento", "Reservei hospedagem"),
      ]),
      t("6.2", "Banco e serviços", "🏦", [
        v("I want to open an account", "Quero abrir uma conta"),
        v("I need to make a transfer", "Preciso de fazer uma transferência", "Preciso fazer uma transferência"),
        v("Where can I withdraw money?", "Onde posso levantar dinheiro?", "Onde posso sacar dinheiro?"),
        v("I forgot my password", "Esqueci-me da minha senha", "Esqueci minha senha"),
        v("Is there a service charge?", "Existe uma taxa de serviço?", "Tem taxa de serviço?"),
        v("I need customer service", "Preciso do apoio ao cliente", "Preciso do atendimento ao cliente"),
      ]),
      t("6.3", "Trabalho e entrevistas", "🧑‍💼", [
        v("I have experience in sales", "Tenho experiência em vendas"),
        v("What are your strengths?", "Quais são os teus pontos fortes?", "Quais são seus pontos fortes?"),
        v("What is the salary range?", "Qual é a faixa salarial?"),
        v("I want to apply for this job", "Quero candidatar-me a este emprego", "Quero me candidatar a esta vaga"),
        v("I have an interview tomorrow", "Tenho uma entrevista amanhã"),
        v("I am responsible for a team", "Sou responsável por uma equipa", "Sou responsável por uma equipe"),
      ]),
      t("6.4", "Explicar ideias", "💡", [
        v("The main reason is", "A principal razão é"),
        v("For example", "Por exemplo"),
        v("In other words", "Por outras palavras", "Em outras palavras"),
        v("As a result", "Como resultado", "Como resultado", ["por isso"]),
        v("Compared with last year", "Comparado com o ano passado"),
        v("Let me summarize", "Deixa-me resumir", "Deixe-me resumir"),
      ]),
      t("6.5", "Conselhos e escolhas", "🧭", [
        v("You should get some rest", "Devias descansar", "Você deveria descansar"),
        v("Why don't we try it?", "Porque não experimentamos?", "Por que não tentamos?"),
        v("If I were you", "Se eu fosse tu", "Se eu fosse você"),
        v("You had better hurry", "É melhor apressares-te", "É melhor você se apressar"),
        v("It is worth trying", "Vale a pena tentar"),
        v("I would avoid that", "Eu evitaria isso"),
      ]),
      t("6.6", "Notícias e atualidade", "📰", [
        v("According to the report", "Segundo o relatório", "De acordo com o relatório"),
        v("It was reported yesterday", "Foi noticiado ontem"),
        v("Prices are increasing", "Os preços estão a subir", "Os preços estão aumentando"),
        v("Sales have decreased", "As vendas diminuíram"),
        v("This is a serious issue", "Este é um assunto sério", "Esta é uma questão séria"),
        v("Have you heard the latest news?", "Ouviste as últimas notícias?", "Você ouviu as últimas notícias?"),
      ]),
    ],
  },
  {
    n: 7,
    stage: "B1 · Vida real",
    title: "Pessoas e escolhas",
    goal: "Falar de relações, conflitos, hábitos, dinheiro e da vida na vizinhança.",
    topics: [
      t("7.1", "Amizades", "🫂", [
        v("Let's hang out", "Vamos sair juntos", "Vamos sair juntos", ["vamos nos encontrar"]),
        v("We get along well", "Damo-nos bem", "Nós nos damos bem"),
        v("Let's keep in touch", "Vamos manter o contacto", "Vamos manter contato"),
        v("I trust you", "Confio em ti", "Confio em você"),
        v("You can count on me", "Podes contar comigo", "Você pode contar comigo"),
        v("They made up after the argument", "Fizeram as pazes depois da discussão"),
      ]),
      t("7.2", "Relacionamentos", "❤️", [
        v("They are dating", "Eles estão a namorar", "Eles estão namorando"),
        v("They broke up last month", "Eles terminaram no mês passado"),
        v("I fell in love", "Apaixonei-me", "Eu me apaixonei"),
        v("We need to be honest", "Precisamos de ser honestos", "Precisamos ser honestos"),
        v("There is no reason to be jealous", "Não há razão para ter ciúmes", "Não há motivo para ciúme"),
        v("She supports my decisions", "Ela apoia as minhas decisões", "Ela apoia minhas decisões"),
      ]),
      t("7.3", "Conflitos e desculpas", "🕊️", [
        v("Let's calm down", "Vamos acalmar-nos", "Vamos nos acalmar"),
        v("It was not my fault", "Não foi culpa minha"),
        v("I apologize for that", "Peço desculpa por isso", "Peço desculpas por isso"),
        v("It was a misunderstanding", "Foi um mal-entendido"),
        v("We need a compromise", "Precisamos de um compromisso", "Precisamos de um acordo"),
        v("We can work things out", "Podemos resolver as coisas"),
      ]),
      t("7.4", "Mudar hábitos", "🌱", [
        v("I used to smoke", "Eu costumava fumar", "Eu fumava antigamente"),
        v("I am getting used to it", "Estou a habituar-me", "Estou me acostumando"),
        v("I gave up sugar", "Deixei o açúcar", "Parei de consumir açúcar"),
        v("I am cutting down on coffee", "Estou a reduzir o café", "Estou diminuindo o café"),
        v("Stick to your plan", "Mantém o teu plano", "Siga seu plano"),
        v("I tried over and over", "Tentei vezes sem conta", "Tentei várias vezes"),
      ]),
      t("7.5", "Dinheiro no dia a dia", "💵", [
        v("I cannot afford it", "Não tenho dinheiro para isso", "Não posso pagar por isso"),
        v("I am saving up for a trip", "Estou a poupar para uma viagem", "Estou juntando dinheiro para uma viagem"),
        v("Can I borrow some money?", "Podes emprestar-me dinheiro?", "Você pode me emprestar dinheiro?"),
        v("I can lend you mine", "Posso emprestar-te o meu", "Posso emprestar o meu para você"),
        v("Do not waste your money", "Não desperdices o teu dinheiro", "Não desperdice seu dinheiro"),
        v("Let's split the bill", "Vamos dividir a conta"),
      ]),
      t("7.6", "Casa e vizinhança", "🏘️", [
        v("The rent is too high", "A renda é muito alta", "O aluguel é muito alto"),
        v("I will call the landlord", "Vou ligar ao senhorio", "Vou ligar para o proprietário"),
        v("We moved in last week", "Mudámo-nos na semana passada", "Nós nos mudamos na semana passada"),
        v("This neighborhood is quiet", "Este bairro é tranquilo"),
        v("The neighbors are noisy", "Os vizinhos fazem barulho", "Os vizinhos são barulhentos"),
        v("I need to fix the sink", "Preciso de arranjar o lavatório", "Preciso consertar a pia"),
      ]),
    ],
  },
  {
    n: 8,
    stage: "B2 · Fluência prática",
    title: "Natural e convincente",
    goal: "Usar phrasal verbs, dar ênfase, argumentar, negociar e apresentar com naturalidade.",
    topics: [
      t("8.1", "Phrasal verbs úteis", "🧩", [
        n("We need to figure it out", "Precisamos de descobrir isso", "Figure out é muito comum para descobrir ou resolver."),
        n("I found out yesterday", "Descobri ontem", "Find out é descobrir uma informação."),
        n("Do not put it off", "Não adies isso", "Put off significa adiar ou procrastinar."),
        n("Carry on with your work", "Continua o teu trabalho", "Carry on significa continuar."),
        n("We came up with a plan", "Arranjámos um plano", "Come up with é criar ou sugerir uma ideia."),
        n("I can deal with it", "Eu consigo tratar disso", "Deal with é lidar com uma situação ou pessoa."),
      ]),
      t("8.2", "Ligar ideias como um nativo", "🔗", [
        v("By the way", "A propósito", "A propósito", ["ja agora"]),
        v("Anyway, what happened?", "De qualquer forma, o que aconteceu?", "Enfim, o que aconteceu?"),
        v("Actually, I agree", "Na verdade, concordo", "Na verdade, eu concordo"),
        v("To be honest", "Para ser sincero", "Para ser sincero", ["para ser sincera", "sinceramente"]),
        v("As far as I know", "Pelo que eu sei", "Até onde eu sei"),
        v("Long story short", "Resumindo a história", "Resumindo"),
      ]),
      t("8.3", "Ênfase e tom", "🎭", [
        v("What a great idea!", "Que ótima ideia!", "Que ótima ideia!", ["que boa ideia"]),
        v("That is so kind of you", "É muita gentileza tua", "Isso é muito gentil da sua parte"),
        v("Not at all", "De maneira nenhuma", "De jeito nenhum", ["de nada"]),
        v("It is kind of difficult", "É meio difícil", "É meio difícil", ["e um pouco dificil"]),
        v("I pretty much agree", "Concordo praticamente", "Eu concordo praticamente"),
        v("No way!", "Nem pensar!", "Não acredito!", ["nao acredito", "de jeito nenhum"]),
      ]),
      t("8.4", "Argumentar com clareza", "⚖️", [
        v("On the one hand", "Por um lado"),
        v("However, there is a problem", "No entanto, há um problema"),
        v("Although it is difficult", "Embora seja difícil"),
        v("Unless you have a better idea", "A menos que tenhas uma ideia melhor", "A menos que você tenha uma ideia melhor"),
        v("Even though we tried", "Apesar de termos tentado", "Mesmo tendo tentado"),
        v("Therefore, we should wait", "Portanto, devemos esperar"),
      ]),
      t("8.5", "Negociar", "🤝", [
        v("I can make you an offer", "Posso fazer-te uma oferta", "Posso fazer uma oferta para você"),
        v("We reached an agreement", "Chegámos a um acordo", "Chegamos a um acordo"),
        v("I have one condition", "Tenho uma condição"),
        v("That sounds fair", "Isso parece justo"),
        v("This is my final offer", "Esta é a minha última oferta"),
        v("I am not ready to walk away", "Ainda não estou pronto para desistir", "Ainda não estou pronto para desistir"),
      ]),
      t("8.6", "Apresentações", "📊", [
        v("Let's get started", "Vamos começar"),
        v("My main point is", "O meu ponto principal é", "Meu ponto principal é"),
        v("To sum up", "Em resumo", "Para resumir"),
        v("Are there any questions?", "Há perguntas?", "Alguém tem perguntas?"),
        v("Thank you for your attention", "Obrigado pela vossa atenção", "Obrigado pela atenção de vocês"),
        v("Let's go over the details", "Vamos rever os detalhes", "Vamos revisar os detalhes"),
      ]),
    ],
  },
  {
    n: 9,
    stage: "B2 · Filmes e cultura",
    title: "Entender sem legendas",
    goal: "Reconhecer fala reduzida, gírias, humor e expressões frequentes em filmes e séries.",
    topics: [
      t("9.1", "Frases de filme", "🎬", [
        v("What is going on?", "O que está a acontecer?", "O que está acontecendo?"),
        v("You are kidding!", "Estás a brincar!", "Você está de brincadeira!", ["voce esta brincando"]),
        v("I have no idea", "Não faço ideia", "Não faço ideia", ["nao sei"]),
        n("It is not what it looks like", "Não é o que parece", "Frase clássica quando alguém interpreta mal uma cena."),
        n("We have got company", "Temos visitas", "Em filmes pode ser um aviso de que alguém se aproxima."),
        n("Get out of here!", "Sai daqui!", "Conforme o tom, também pode significar: não acredito!"),
      ]),
      t("9.2", "Fala reduzida", "⚡", [
        n("I am gonna leave", "Eu vou embora", "Gonna é a fala reduzida de going to."),
        n("Do you wanna come?", "Queres vir?", "Wanna é a fala reduzida de want to."),
        n("I gotta go", "Tenho de ir", "Gotta é a fala reduzida de got to: ter de fazer algo."),
        n("It is kinda late", "Está meio tarde", "Kinda é a fala reduzida de kind of."),
        n("Lemme see", "Deixa-me ver", "Lemme é a fala reduzida de let me."),
        n("Gimme a minute", "Dá-me um minuto", "Gimme é a fala reduzida de give me."),
      ]),
      t("9.3", "Expressões idiomáticas", "🎲", [
        n("It is a piece of cake", "É muito fácil", "Literalmente seria pedaço de bolo; o sentido real é algo fácil."),
        n("I am under the weather", "Estou indisposto", "Expressão comum para dizer que não te sentes bem."),
        n("Break a leg!", "Boa sorte!", "Usa-se para desejar sucesso, sobretudo antes de atuar."),
        n("Let's hit the road", "Vamos pôr-nos a caminho", "Significa começar uma viagem ou sair."),
        n("We are on the same page", "Estamos de acordo", "Significa ter o mesmo entendimento ou objetivo."),
        n("It costs a fortune", "Custa uma fortuna", "Usa-se para algo muito caro."),
      ]),
      t("9.4", "Gírias do dia a dia", "😎", [
        n("It is no big deal", "Não é nada de especial", "Também serve para dizer que não há problema."),
        n("My bad", "Foi erro meu", "Forma informal de assumir uma culpa pequena."),
        n("For real?", "A sério?", "Pergunta informal para confirmar se algo é verdade."),
        n("Chill out", "Calma", "Pode significar relaxar ou acalmar-se, conforme o tom."),
        n("I am in", "Eu topo", "Usa-se para aceitar um plano ou convite."),
        n("That was awesome", "Aquilo foi fantástico", "Awesome é um elogio informal muito frequente."),
      ]),
      t("9.5", "Falar de filmes", "🍿", [
        v("This scene is creepy", "Esta cena é arrepiante", "Esta cena é assustadora"),
        v("The movie is hilarious", "O filme é hilariante", "O filme é hilário"),
        v("The ending was heartbreaking", "O final foi de partir o coração", "O final foi de cortar o coração"),
        v("It is a very intense story", "É uma história muito intensa"),
        v("The acting was stunning", "A representação foi impressionante", "A atuação foi impressionante"),
        v("That moment was awkward", "Aquele momento foi embaraçoso", "Aquele momento foi constrangedor"),
      ]),
      t("9.6", "Acompanhar o enredo", "📺", [
        v("The plot is confusing", "O enredo é confuso"),
        v("Who is the main character?", "Quem é a personagem principal?", "Quem é o personagem principal?"),
        v("This is my favorite scene", "Esta é a minha cena favorita"),
        v("I watched the whole season", "Vi a temporada inteira", "Assisti à temporada inteira"),
        v("Do not spoil the ending", "Não estragues o final", "Não estrague o final", ["nao conte o final"]),
        v("It is based on a true story", "Baseia-se numa história real", "É baseado em uma história real"),
      ]),
    ],
  },
  {
    n: 10,
    stage: "B2+ · Autonomia",
    title: "Conversa com confiança",
    goal: "Entender intenções e humor, aprofundar conversas e reagir com espontaneidade.",
    topics: [
      t("10.1", "Humor e ironia", "😏", [
        n("I am just kidding", "Estou só a brincar", "Usa-se depois de uma brincadeira para deixar a intenção clara."),
        n("Are you being sarcastic?", "Estás a ser sarcástico?", "Ironia: dizer uma coisa querendo comunicar outra."),
        n("That is a good pun", "Esse trocadilho é bom", "Pun é uma brincadeira com palavras de sons ou sentidos parecidos."),
        n("It is an inside joke", "É uma piada interna", "Uma piada que só um grupo específico compreende."),
        n("Very funny", "Muita graça", "Pode ser elogio sincero ou ironia; a entoação decide."),
        n("You got me", "Apanhaste-me", "Pode admitir uma boa brincadeira ou uma pergunta sem resposta."),
      ]),
      t("10.2", "Escuta avançada", "🎧", [
        v("I caught every word", "Percebi todas as palavras", "Entendi todas as palavras"),
        v("He has a strong accent", "Ele tem um sotaque forte"),
        v("She speaks really fast", "Ela fala muito depressa", "Ela fala muito rápido"),
        v("He is mumbling", "Ele está a resmungar", "Ele está murmurando"),
        v("Turn on the subtitles", "Liga as legendas", "Ative as legendas"),
        v("Can you rewind that part?", "Podes retroceder essa parte?", "Você pode voltar essa parte?"),
      ]),
      t("10.3", "Conversas profundas", "🌊", [
        v("From my point of view", "Do meu ponto de vista"),
        v("This is meaningful to me", "Isto tem significado para mim", "Isso é significativo para mim"),
        v("We have different values", "Temos valores diferentes"),
        v("I respect your beliefs", "Respeito as tuas crenças", "Respeito suas crenças"),
        v("Try to see my perspective", "Tenta ver a minha perspetiva", "Tente ver minha perspectiva"),
        v("We have a lot in common", "Temos muito em comum"),
      ]),
      t("10.4", "Histórias envolventes", "✨", [
        v("It happened out of the blue", "Aconteceu do nada"),
        v("Looking back, I understand", "Olhando para trás, eu compreendo", "Olhando para trás, eu entendo"),
        v("It turns out I was right", "Afinal eu tinha razão"),
        v("The next thing I knew", "Quando dei por mim", "Quando percebi"),
        v("It was an unforgettable day", "Foi um dia inesquecível"),
        v("You had to be there", "Tinhas de lá estar para perceber", "Você precisava estar lá para entender"),
      ]),
      t("10.5", "Falar com confiança", "🎤", [
        v("Let me introduce myself", "Deixa-me apresentar-me", "Deixe-me me apresentar"),
        v("I feel confident speaking", "Sinto-me confiante a falar", "Me sinto confiante falando"),
        v("I got my point across", "Consegui fazer-me entender", "Consegui transmitir meu ponto"),
        v("I can think on my feet", "Consigo improvisar", "Consigo pensar rápido"),
        v("Could you speak up?", "Podes falar mais alto?", "Você pode falar mais alto?"),
        v("I can handle the questions", "Consigo responder às perguntas", "Consigo lidar com as perguntas"),
      ]),
      t("10.6", "Desafio de autonomia", "🏆", [
        v("I did not see that coming", "Não esperava por essa", "Eu não vi isso chegando"),
        v("Let's get down to business", "Vamos ao que interessa"),
        v("It is up to you", "A decisão é tua", "A decisão é sua", ["voce decide"]),
        v("I am on my way", "Estou a caminho"),
        v("We are in this together", "Estamos juntos nisto", "Estamos juntos nisso"),
        v("Now I can follow the conversation", "Agora consigo acompanhar a conversa"),
      ]),
    ],
  },
];

/** Curriculum v6 classes replace the old lessons of the same number; Class 1 stays as approved. */
export const LEVELS: Level[] = [
  ...OLD_LEVELS.map((level) => NEW_LEVELS.find((item) => item.n === level.n) ?? level),
  ...NEW_LEVELS.filter((item) => !OLD_LEVELS.some((level) => level.n === item.n)),
].sort((a, b) => a.n - b.n);
