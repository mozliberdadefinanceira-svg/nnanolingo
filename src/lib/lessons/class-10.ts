import { lesson as l } from "./authoring";
import type { ClassSpec } from "./spec";
import type { Row } from "./authoring";

/** One participle lesson: "I have gone" rows built from individually authored verbs. */
const participles = (id: string, n: number, verbs: [string, string, string, string, string][], combos: Parameters<typeof l>[5]) =>
  l(id, `Particípios irregulares (${n})`, "🧱", "Para dizer o que já fizeste na vida, usa have ou has mais o particípio do verbo. Hoje aprendes o particípio de cinco verbos irregulares da 8ª Classe.",
    verbs.map(([en, pt, use, exEn, exPt]) => [en, pt, use, exEn, exPt] as Row), combos);

/** 10ª classe — Conversa independente (curriculum v6). */
export const CLASS_10: ClassSpec = { n: 10, stage: "B1 · Conversa independente", title: "Conversa independente", goal: "Resolver situações reais sozinho, dar conselhos, falar de obrigações e de experiências.", lessons: [
 l("10.1", "Conselhos", "🧑‍🏫", "Para dar um conselho usa should. Had better é um conselho mais forte, muito usado nos Estados Unidos.", [
  ["You should rest", "Tu devias descansar", "Should mais o verbo na forma normal, sem to."],
  ["You shouldn't worry", "Tu não devias preocupar-te", "Shouldn't é should not."],
  ["You'd better hurry", "É melhor apressares-te", "You'd better é you had better: conselho forte, quase um aviso."],
  ["If I were you, I would go", "Se eu fosse tu, eu ia", "Frase pronta para um conselho pessoal. Diz-se were, mesmo com I."],
  ["What should I do?", "O que devo fazer?", "Para pedir um conselho."],
 ], [["You should see a doctor", "Tu devias ir ao médico", "en-pt"], ["You shouldn't work today", "Tu não devias trabalhar hoje", "pt-en"]]),
 l("10.2", "Obrigação", "⚠️", "Must e have to dizem que algo é obrigatório. Atenção à negativa: mustn't é proibido, don't have to é não é preciso.", [
  ["I must go", "Eu tenho de ir", "Must mais o verbo na forma normal: obrigação forte."],
  ["I have to work", "Eu tenho de trabalhar", "Have to é a forma mais comum no dia a dia americano."],
  ["You don't have to pay", "Tu não precisas de pagar", "Não é obrigatório: podes, se quiseres."],
  ["You mustn't smoke here", "É proibido fumar aqui", "Mustn't é proibição. Não confundas com don't have to."],
  ["Do I have to wait?", "Eu tenho de esperar?", "A pergunta faz-se com do."],
 ], [["You don't have to come tomorrow", "Tu não precisas de vir amanhã", "en-pt"], ["I have to study tonight", "Eu tenho de estudar hoje à noite", "pt-en"]]),
 l("10.3", "Pedidos educados", "🙏", "Três formas educadas de pedir. Could you e would you pedem a alguém que faça algo. May I pede autorização.", [
  ["Could you help me?", "Podia ajudar-me?", "Mais educado do que can you."],
  ["Would you open the door?", "Podia abrir a porta?", "Pedido educado com would."],
  ["May I come in?", "Posso entrar?", "May I pede autorização, de forma formal."],
  ["Of course", "Claro", "Resposta simpática a um pedido."],
  ["I'm afraid not", "Receio que não", "Forma educada de dizer não."],
 ], [["Could you repeat that, please?", "Podia repetir isso, por favor?", "en-pt"], ["May I sit here?", "Posso sentar-me aqui?", "pt-en"]]),
 participles("10.4", 1, [
  ["I have gone", "Eu fui", "Gone é o particípio de go.", "She has gone home.", "Ela foi para casa."],
  ["I have had", "Eu tive", "Had é o particípio de have.", "I have had a good day.", "Eu tive um bom dia."],
  ["I have done", "Eu fiz", "Done é o particípio de do. Diz dân.", "I have done my work.", "Eu fiz o meu trabalho."],
  ["I have eaten", "Eu comi", "Eaten é o particípio de eat.", "We have eaten.", "Nós comemos."],
  ["I have drunk", "Eu bebi", "Drunk é o particípio de drink.", "He has drunk the water.", "Ele bebeu a água."],
 ], [["I have done my homework", "Eu fiz o meu trabalho de casa", "en-pt"], ["She has gone to the market", "Ela foi ao mercado", "pt-en"]]),
 participles("10.5", 2, [
  ["I have seen", "Eu vi", "Seen é o particípio de see.", "I have seen this movie.", "Eu vi este filme."],
  ["I have come", "Eu vim", "Come é igual à forma normal.", "They have come.", "Eles vieram."],
  ["I have gotten", "Eu recebi", "No inglês americano, o particípio de get é gotten.", "I have gotten your message.", "Eu recebi a tua mensagem."],
  ["I have made", "Eu fiz", "Made é igual ao passado.", "She has made dinner.", "Ela fez o jantar."],
  ["I have taken", "Eu apanhei", "Taken é o particípio de take.", "He has taken the bus.", "Ele apanhou o autocarro."],
 ], [["I have seen your brother", "Eu vi o teu irmão", "en-pt"], ["She has made the food", "Ela fez a comida", "pt-en"]]),
 participles("10.6", 3, [
  ["I have bought", "Eu comprei", "Bought é igual ao passado.", "I have bought bread.", "Eu comprei pão."],
  ["I have said", "Eu disse", "Said é igual ao passado.", "He has said no.", "Ele disse não."],
  ["I have given", "Eu dei", "Given é o particípio de give.", "She has given me a book.", "Ela deu-me um livro."],
  ["I have written", "Eu escrevi", "Written é o particípio de write. Tem dois t.", "I have written a message.", "Eu escrevi uma mensagem."],
  ["I have read", "Eu li", "Read escreve-se igual e soa réd, como no passado.", "I have read this book.", "Eu li este livro."],
 ], [["I have written three messages", "Eu escrevi três mensagens", "en-pt"], ["He has bought a car", "Ele comprou um carro", "pt-en"]]),
 participles("10.7", 4, [
  ["I have slept", "Eu dormi", "Slept é igual ao passado.", "I have slept well.", "Eu dormi bem."],
  ["I have spoken", "Eu falei", "Spoken é o particípio de speak.", "I have spoken to her.", "Eu falei com ela."],
  ["I have left", "Eu saí", "Left é igual ao passado.", "They have left.", "Eles saíram."],
  ["I have found", "Eu encontrei", "Found é igual ao passado.", "I have found my keys.", "Eu encontrei as minhas chaves."],
  ["I have known", "Eu conheço", "Known é o particípio de know. Usa-se para algo que vem de antes e continua.", "I have known him for years.", "Eu conheço-o há anos."],
 ], [["I have found my phone", "Eu encontrei o meu telefone", "en-pt"], ["She has spoken to the teacher", "Ela falou com a professora", "pt-en"]]),
 participles("10.8", 5, [
  ["I have thought", "Eu pensei", "Thought é igual ao passado.", "I have thought about it.", "Eu pensei nisso."],
  ["I have told", "Eu contei", "Told é igual ao passado.", "I have told him.", "Eu contei-lhe."],
  ["I have met", "Eu conheci", "Met é igual ao passado.", "I have met your mother.", "Eu conheci a tua mãe."],
  ["I have paid", "Eu paguei", "Paid é igual ao passado.", "I have paid.", "Eu paguei."],
  ["I have begun", "Eu comecei", "Begun é o particípio de begin.", "We have begun.", "Nós começámos."],
 ], [["I have met your family", "Eu conheci a tua família", "en-pt"], ["We have paid for the food", "Nós pagámos a comida", "pt-en"]]),
 l("10.9", "Have you ever…? Never, yet e already", "🌍", "Com o present perfect falas de experiências de vida, sem dizer quando. Ever pergunta se alguma vez. Never é nunca. Yet é ainda ou já, no fim da frase. Already já conheces da 6ª Classe.", [
  ["Have you ever been to Brazil?", "Já alguma vez foste ao Brasil?", "Ever pergunta por qualquer momento da vida. Been to é ter ido e voltado."],
  ["I have never seen snow", "Eu nunca vi neve", "Never vem entre have e o particípio."],
  ["I haven't finished yet", "Eu ainda não acabei", "Yet vem no fim, em negativas e perguntas."],
  ["I have already eaten", "Eu já comi", "Already vem entre have e o particípio."],
  ["Yes, I have", "Sim, já", "Resposta curta: repete-se have."],
 ], [["Have you ever eaten fish? Yes, I have", "Já alguma vez comeste peixe? Sim, já", "en-pt"], ["I have never been to Portugal", "Eu nunca fui a Portugal", "pt-en"]]),
 l("10.10", "Condições reais", "🌧️", "Para falar de algo que pode mesmo acontecer, usa if mais presente, e will na outra parte. Depois de if não se usa will.", [
  ["If it rains, I will stay at home", "Se chover, eu fico em casa", "If mais presente, depois will."],
  ["If you study, you will pass", "Se estudares, vais passar", "A condição vem no presente: if you study."],
  ["I will call you if I can", "Eu ligo-te se puder", "A ordem pode trocar. Sem vírgula quando if vem no meio."],
  ["If I don't work, I won't have money", "Se eu não trabalhar, não vou ter dinheiro", "As duas partes podem ser negativas."],
 ], [["If it rains, we will stay here", "Se chover, nós ficamos aqui", "en-pt"], ["If you come, I will cook", "Se vieres, eu cozinho", "pt-en"]]),
 l("10.11", "Manter a conversa e pedir esclarecimento", "🗣️", "Frases curtas para mostrar interesse e para pedir que repitam ou expliquem.", [
  ["Really?", "A sério?", "Mostra interesse ou surpresa."],
  ["Tell me more", "Conta-me mais", "Convida a outra pessoa a continuar."],
  ["Could you repeat that?", "Podia repetir isso?", "Quando não ouviste bem."],
  ["What do you mean?", "O que queres dizer?", "Quando ouviste, mas não entendeste a ideia."],
  ["I see", "Estou a ver", "Mostra que entendeste."],
 ], [["Really? Tell me more", "A sério? Conta-me mais", "en-pt"], ["Sorry, what do you mean?", "Desculpa, o que queres dizer?", "pt-en"]]),
 l("10.12", "Resolver problemas", "🛠️", "Vais explicar que algo não funciona e pedir ajuda.", [
  ["It is not working", "Não está a funcionar", "Work também quer dizer funcionar."],
  ["Something is wrong", "Há algo errado", "Quando não sabes exatamente o que é."],
  ["Can you help me?", "Podes ajudar-me?", "Pedido direto de ajuda."],
  ["My phone is broken", "O meu telefone está avariado", "Broken é partido ou avariado."],
  ["Can you fix it?", "Consegues arranjá-lo?", "Fix é arranjar, consertar."],
 ], [["My phone is not working. Can you help me?", "O meu telefone não está a funcionar. Podes ajudar-me?", "en-pt"], ["Something is wrong with my computer", "Há algo errado com o meu computador", "pt-en"]]),
 l("10.13", "Situação de vida: viagem e aeroporto", "✈️", "Frases para o aeroporto, do balcão à porta de embarque.", [
  ["Passport", "Passaporte", "O documento para viajar para outro país.", "Here is my passport.", "Aqui está o meu passaporte."],
  ["Flight", "Voo", "A viagem de avião.", "My flight is at nine.", "O meu voo é às nove."],
  ["Gate", "Porta de embarque", "O lugar onde se entra para o avião.", "Where is gate five?", "Onde fica a porta cinco?"],
  ["Luggage", "Bagagem", "As malas. Não tem plural: my luggage.", "I have lost my luggage.", "Eu perdi a minha bagagem."],
  ["Boarding pass", "Cartão de embarque", "O papel ou ecrã que te deixa entrar no avião.", "May I see your boarding pass?", "Posso ver o seu cartão de embarque?"],
  ["Delayed", "Atrasado", "Quando o voo sai mais tarde.", "The flight is delayed.", "O voo está atrasado."],
 ], [["Where is the gate for my flight?", "Onde fica a porta de embarque do meu voo?", "en-pt"], ["My flight is delayed", "O meu voo está atrasado", "pt-en"]]),
 l("10.14", "Situação de vida: banco e serviços", "🏦", "Palavras e pedidos para tratar de dinheiro no banco.", [
  ["Account", "Conta", "A conta no banco.", "I'd like to open an account.", "Eu queria abrir uma conta."],
  ["Cash", "Dinheiro vivo", "Notas e moedas.", "Can I pay in cash?", "Posso pagar em dinheiro?"],
  ["ATM", "Caixa automático", "A máquina onde se levanta dinheiro. Dizem-se as letras: êi, ti, ém.", "Is there an ATM near here?", "Há um caixa automático aqui perto?"],
  ["Withdraw", "Levantar", "Tirar dinheiro da conta.", "I need to withdraw money.", "Eu preciso de levantar dinheiro."],
  ["Deposit", "Depositar", "Pôr dinheiro na conta.", "I'd like to deposit this.", "Eu queria depositar isto."],
  ["Fee", "Taxa", "O que o banco cobra pelo serviço.", "Is there a fee?", "Há alguma taxa?"],
 ], [["I'd like to open an account", "Eu queria abrir uma conta", "en-pt"], ["Is there an ATM near here?", "Há um caixa automático aqui perto?", "pt-en"]]),
 l("10.15", "Situação de vida: entrevista de emprego", "💼", "Vais apresentar-te e falar da tua experiência numa entrevista.", [
  ["Job interview", "Entrevista de emprego", "A conversa para conseguir um trabalho.", "I have a job interview tomorrow.", "Eu tenho uma entrevista de emprego amanhã."],
  ["Experience", "Experiência", "O que já fizeste no trabalho.", "I have three years of experience.", "Eu tenho três anos de experiência."],
  ["Skills", "Competências", "O que sabes fazer bem.", "What are your skills?", "Quais são as suas competências?"],
  ["Salary", "Salário", "O que se recebe pelo trabalho.", "What is the salary?", "Qual é o salário?"],
  ["Resume", "Currículo", "O documento com os teus estudos e trabalhos. É a palavra americana.", "Here is my resume.", "Aqui está o meu currículo."],
  ["I have worked as a driver", "Eu trabalhei como motorista", "Present perfect para falar da experiência. As a mais a profissão."],
 ], [["I have worked as a teacher for two years", "Eu trabalhei como professor durante dois anos", "en-pt"], ["I have a job interview tomorrow", "Eu tenho uma entrevista de emprego amanhã", "pt-en"]]),
 l("10.16", "Phrasal verbs do dia a dia (1)", "🔌", "Um phrasal verb é um verbo mais uma partícula que lhe muda o sentido. Aprende a ideia da partícula: on é ligar ou vestir, off é desligar ou tirar.", [
  ["Turn on", "Ligar", "On dá a ideia de pôr a funcionar.", "Turn on the light.", "Liga a luz."],
  ["Turn off", "Desligar", "Off dá a ideia de parar.", "Turn off the television.", "Desliga a televisão."],
  ["Put on", "Vestir", "On: pôr em cima do corpo.", "Put on your jacket.", "Veste o casaco."],
  ["Take off", "Tirar", "Off: tirar do corpo. Também é descolar, no avião.", "Take off your shoes.", "Tira os sapatos."],
  ["Pick up", "Apanhar", "Levantar algo do chão, ou ir buscar alguém.", "I'll pick you up at six.", "Eu vou buscar-te às seis."],
  ["Look for", "Procurar", "For: à procura de.", "I'm looking for my keys.", "Estou à procura das minhas chaves."],
 ], [["Turn off the light, please", "Desliga a luz, por favor", "en-pt"], ["I'm looking for my phone", "Estou à procura do meu telefone", "pt-en"]]),
 l("10.17", "Phrasal verbs do dia a dia (2)", "🚪", "Mais seis phrasal verbs. A partícula out dá a ideia de sair; back, de voltar.", [
  ["Find out", "Descobrir", "Ficar a saber uma informação.", "I found out the truth.", "Eu descobri a verdade."],
  ["Give up", "Desistir", "Parar de tentar.", "Don't give up.", "Não desistas."],
  ["Come back", "Voltar", "Back: de volta.", "Come back soon.", "Volta depressa."],
  ["Go out", "Sair", "Out: para fora. Também é sair para se divertir.", "We went out last night.", "Nós saímos ontem à noite."],
  ["Get in", "Entrar", "Entrar num carro ou num táxi.", "Get in the car.", "Entra no carro."],
  ["Get out", "Sair", "Sair de um carro ou de um lugar.", "Get out of the car.", "Sai do carro."],
 ], [["Don't give up. Come back tomorrow", "Não desistas. Volta amanhã", "en-pt"], ["We went out last night", "Nós saímos ontem à noite", "pt-en"]]),
 l("10.18", "Conversa final: conversa livre", "💬", "Vais juntar conselhos, experiências e pedidos para conversar com as tuas próprias palavras.", [
  ["Have you ever traveled by plane?", "Já alguma vez viajaste de avião?", "Experiência de vida com ever."],
  ["I think you should try it", "Eu acho que devias experimentar", "Opinião mais conselho."],
  ["I have to go now", "Eu tenho de ir agora", "Obrigação, para terminar a conversa."],
  ["Could you tell me more?", "Podia contar-me mais?", "Pedido educado para manter a conversa."],
  ["If I have time, I will call you", "Se eu tiver tempo, eu ligo-te", "Condição real."],
 ], [["Have you ever been to the United States?", "Já alguma vez foste aos Estados Unidos?", "en-pt"], ["I have to go now. I will call you", "Eu tenho de ir agora. Eu ligo-te", "pt-en"]]),
] };
