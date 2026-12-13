import type { SkillClass } from "./spec";

export const SKILL_CLASSES_08_15: SkillClass[] = [
  {
    classNumber: 8,
    title: "Contar o que aconteceu",
    reading: {
      title: "Uma mensagem e uma história curta",
      instructions: "Lê a mensagem e a história. Toca numa palavra para ouvir, ver o significado e guardá-la na revisão.",
      text: `Hi Maya,\n\nLast Saturday, I visited my cousins in a small town near the lake. We left home early because the weather was beautiful. First, we walked along the water and took some pictures. Then we bought bread, fruit, and cheese at the market. Suddenly, a little dog took one of our sandwiches! We laughed, but we were still hungry, so we bought another one.\n\nAfter that, my cousin Luis played his guitar under a big tree. I didn't know he could play so well. Two years ago, he was afraid to play in front of other people. Now he plays every weekend.\n\nFinally, we watched the sunset and returned home by bus. I was tired, but I felt happy. It was a simple day, and that made it special. What did you do last weekend?\n\nLove,\nDaniel`,
      questions: [
        { prompt: "Where did Daniel go last Saturday?", answer: "He visited his cousins in a small town near the lake." },
        { prompt: "What happened at the market?", answer: "A little dog took one of their sandwiches, so they bought another one." },
        { prompt: "How did Daniel feel at the end of the day?", answer: "He was tired but happy." },
      ],
    },
    writing: [
      { id: "form-message", title: "Formulário americano e mensagem curta", prompt: "Preenche o formulário americano e escreve uma mensagem curta a contar o que fizeste no fim de semana passado.", americanForm: true, minWords: 35, maxWords: 90 },
    ],
    conversation: { title: "O que fizeste ontem", goal: "Conta o que fizeste ontem, usando o passado e acrescentando pormenores. Responde com as tuas próprias palavras.", opening: "What did you do yesterday? Tell me about your day." },
  },
  {
    classNumber: 9,
    title: "Planos e comparações",
    reading: {
      title: "Convite e anúncio",
      instructions: "Lê o convite e o anúncio. Repara nas datas, nos planos e nas respostas possíveis.",
      text: `MOVIE NIGHT AT THE COMMUNITY CENTER\n\nWould you like to join us this Friday at 7:30 p.m.? We're going to watch a new family comedy. The room is bigger than the one we used last month, and the tickets are cheaper than usual: $5 for adults and $3 for students. There will be free popcorn too.\n\nHi Jordan,\n\nAre you going to come on Friday? I'm meeting Sara outside the center at 7:15. I think you'll like the movie. It's supposed to be as funny as the one we saw in June.\n\nIf you can't come, maybe we can have lunch on Saturday instead. The new café on Pine Street is better than the old one, and it isn't as crowded. Call me back when you can.\n\nAlex`,
      questions: [
        { prompt: "When and where will Alex meet Sara?", answer: "They will meet outside the community center on Friday at 7:15 p.m." },
        { prompt: "What does Alex suggest if Jordan cannot come?", answer: "He suggests having lunch at the new café on Pine Street on Saturday." },
      ],
    },
    writing: [{ id: "invitation", title: "Convidar, aceitar ou recusar", prompt: "Escolhe uma situação: convida um amigo para um encontro, aceita um convite ou recusa com educação e sugere outro momento.", minWords: 60, maxWords: 60 }],
    conversation: { title: "Combinar um encontro", goal: "Combina um encontro: sugere dia, hora e lugar, responde a alterações e fecha o plano.", opening: "Hi! I'd like to see you this weekend. When are you free?" },
  },
  {
    classNumber: 10,
    title: "Conversa independente",
    reading: {
      title: "E-mail e aviso público",
      instructions: "Lê o e-mail e o aviso. Procura o objetivo da mensagem e as informações importantes.",
      text: `Dear Community Center team,\n\nI have never used your sports facilities before, but I would like to join the swimming program. Could you tell me how much the monthly membership costs? I would also like to know whether I have to bring my own towel and lock. If there is a form to complete, could you send it to me?\n\nI work until 6 p.m., so I should attend an evening class. Would it be possible to visit the center this Thursday at 6:30?\n\nThank you for your help.\n\nBest regards,\nNadia\n\nPUBLIC NOTICE\n\nThe main entrance will be closed for repairs next Monday. Visitors must use the side entrance on Green Avenue. You don't have to check in twice, but you mustn't enter the pool area without your membership card. If you have questions, a staff member can help you at the temporary desk.`,
      questions: [
        { prompt: "What information does Nadia request?", answer: "She asks about the monthly price, towels and locks, the form, and a possible Thursday visit." },
        { prompt: "Which entrance must visitors use on Monday?", answer: "They must use the side entrance on Green Avenue." },
      ],
    },
    listening: {
      title: "Um problema no aeroporto",
      duration: "Diálogo de cerca de 1–2 minutos",
      instructions: "Ouve o diálogo sem ler. Depois responde às perguntas e, se precisares, compara com a transcrição.",
      script: `Agent: Good morning. May I see your passport, please?\nTraveler: Good morning. Here it is. I think something is wrong with my booking. The screen says my flight has been canceled.\nAgent: Let me check. Yes, the ten o'clock flight to Chicago was canceled because of the weather. Have you ever flown through Dallas?\nTraveler: No, I haven't. Is there another way to get to Chicago today?\nAgent: Yes. I can put you on a flight to Dallas at eleven thirty, and then you can take a connecting flight at three fifteen. You will arrive at six forty.\nTraveler: That sounds good. Could you tell me if I have to collect my suitcase in Dallas?\nAgent: No, you don't have to do that. It will go directly to Chicago. But you should go to the new gate as soon as you arrive, because you won't have much time.\nTraveler: I see. Would you print the new boarding passes for me?\nAgent: Of course. Here they are. Your first flight leaves from Gate twelve. It is not working normally today, so please listen for announcements. We may change it to Gate fourteen.\nTraveler: Thank you. Can you help me with one more thing? I was going to meet my sister at noon. I should call her before I leave.\nAgent: Certainly. There is a quieter seating area behind the coffee shop. You can make your call there.\nTraveler: Great. I really appreciate your help.\nAgent: You're welcome. If you need anything else, come back to this desk.`,
      questions: [
        { prompt: "Why was the original flight canceled?", answer: "It was canceled because of the weather." },
        { prompt: "Does the traveler have to collect the suitcase in Dallas?", answer: "No. It will go directly to Chicago." },
        { prompt: "What should the traveler do when arriving in Dallas?", answer: "Go to the new gate as soon as possible and listen for announcements." },
      ],
    },
    writing: [{ id: "information-email", title: "E-mail para pedir informação", prompt: "Escreve um e-mail curto a um centro desportivo ou escola. Pede preços, horários e instruções para a primeira visita.", minWords: 80, maxWords: 80 }],
    mediation: {
      title: "Explicar um aviso simples",
      prompt: "Lê o aviso em português e explica a informação principal em inglês a uma pessoa que não fala português.",
      source: "AVISO: Na próxima segunda-feira, a entrada principal estará fechada para reparações. Use a entrada lateral na Avenida Verde. Os visitantes devem apresentar o cartão na receção. A piscina abre às 8h e fecha às 20h. Não é necessário reservar, mas é proibido entrar sem calçado adequado.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Conversa livre", goal: "Conversa sobre um problema real, uma experiência ou um plano. Mantém a conversa, pede esclarecimentos e usa as tuas próprias palavras, sem opções prontas.", opening: "Tell me about something new you have tried recently. How did it go?" },
  },
  {
    classNumber: 11,
    title: "Ligar o passado ao presente",
    reading: {
      title: "Uma biografia curta",
      instructions: "Lê a biografia. Observa como os acontecimentos passados se ligam ao presente.",
      text: `Amina Cruz was born in a coastal town where her parents sold fruit and vegetables. When she was twelve, her family moved to the capital. She had never lived in a large city before, and at first she missed the sea and her old friends. She used to spend hours walking on the beach after school, but in the new apartment she had to find different ways to spend her free time.\n\nWhile she was attending high school, Amina joined a photography club. A teacher had noticed that she always looked carefully at people and places. He gave her an old camera and taught her how to use it. By the time she finished school, she had taken hundreds of pictures and had helped organize two small exhibitions.\n\nFor the last eight years, Amina has worked as a photographer. She has recently started teaching young people too. She has been running a free weekend class since January. Her students learn to tell stories about their own neighborhoods instead of copying pictures from the internet.\n\nAmina's life has changed in many ways, but one thing has stayed the same: she still loves watching the ocean. Last year, she returned to her hometown for the first time in five years. The market had moved, many houses had been repaired, and some of her childhood friends had moved away. Nevertheless, when she stood on the beach with her camera, she felt that she had never really left.`,
      questions: [
        { prompt: "How did Amina's free time change after she moved?", answer: "She used to walk on the beach, but in the city she had to find other activities and joined a photography club." },
        { prompt: "What has she been doing since January?", answer: "She has been running a free weekend photography class for young people." },
        { prompt: "What did she find when she returned home?", answer: "Many things had changed, but she still felt connected to the beach and her hometown." },
      ],
    },
    writing: [{ id: "news-email", title: "Novidades a um amigo", prompt: "Escreve um e-mail informal a um amigo. Conta como a tua vida mudou nos últimos anos e o que tens feito recentemente.", minWords: 120, maxWords: 120 }],
    mediation: {
      title: "Explicar uma informação pessoal",
      prompt: "Explica em inglês a mensagem principal deste aviso, sem traduzir palavra por palavra.",
      source: "A biblioteca mudou de horário. Desde janeiro abre às 9h e fecha às 18h. Quem já tinha cartão não precisa de fazer um novo. Os livros que foram requisitados antes da mudança podem ser devolvidos até sexta-feira sem multa.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Como a tua vida mudou", goal: "Conta como a tua vida mudou nos últimos anos. Compara o passado com o presente e explica uma mudança importante.", opening: "How has your life changed over the last few years?" },
  },
  {
    classNumber: 12,
    title: "Perguntar e descrever com precisão",
    reading: {
      title: "Avaliações e instruções",
      instructions: "Lê as avaliações e as instruções de devolução. Separa opiniões de regras objetivas.",
      text: `PRODUCT REVIEWS — PORTABLE LAMP\n\n★★★★★ “Small but bright”\nI bought this lamp for my bedroom. It is light enough to carry around the house, and the battery lasts all week. The instructions were clear, though the first charging took longer than I expected.\n\n★★☆☆☆ “Stopped working”\nThe lamp was attractive and easy to use, but the switch stopped working after two weeks. I don't know whether the problem was caused by the battery or the switch. I returned it to the store.\n\nRETURNS AND EXCHANGES\n\nYou may return an unused item within 30 days. Please bring the receipt and the original box. If you no longer have the receipt, could you tell me the date and payment method? We can usually find the order.\n\nItems that are damaged when they arrive will be replaced. If you simply prefer another color, you can exchange the item as long as it has not been used. Refunds are made through the original payment method. Neither gift cards nor delivery charges are refunded. If you bought the item online, do you know where the return label is? It is attached to the confirmation e-mail. If it isn't there, contact customer service before sending the package.`,
      questions: [
        { prompt: "What problems did the two reviewers mention?", answer: "The first charging took longer than expected; the second reviewer's switch stopped working after two weeks." },
        { prompt: "Can a customer exchange an unused item without a receipt?", answer: "Usually the store can find the order using the date and payment method, and an unused item can be exchanged." },
        { prompt: "What is never refunded?", answer: "Gift cards and delivery charges are not refunded." },
      ],
    },
    writing: [{ id: "complaint", title: "E-mail de reclamação", prompt: "Escreve um e-mail de reclamação sobre um produto ou serviço. Explica o problema, quando aconteceu e se queres reparação, troca ou reembolso.", minWords: 150, maxWords: 150 }],
    mediation: {
      title: "Regras de uma loja",
      prompt: "Explica as regras em inglês a um amigo. Mantém prazos, condições e a diferença entre troca e reembolso.",
      source: "TROCAS E DEVOLUÇÕES: Pode devolver um artigo sem uso até 30 dias após a compra. Traga o recibo e a embalagem original. Se não tiver recibo, informe a data e a forma de pagamento. Artigos com defeito serão substituídos. Para trocar apenas a cor, o artigo não pode ter sido usado. O reembolso é feito pela mesma forma de pagamento; os custos de entrega não são devolvidos.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Resolver uma reclamação", goal: "Faz o papel de cliente numa loja. Explica um problema, pergunta com educação e chega a uma solução.", opening: "Good afternoon. How can I help you with your purchase today?" },
  },
  {
    classNumber: 13,
    title: "Factos, processos e tecnologia",
    reading: {
      title: "Como o café chega à chávena",
      instructions: "Primeiro lê por alto para identificar as etapas. Depois procura os dados pedidos nas perguntas.",
      text: `Coffee begins as the seed of a fruit that grows best in warm climates with enough rain. The fruit is usually called a cherry because it becomes red when it is ripe. On many farms, the cherries are picked by hand so that unripe fruit is left on the plant. This takes time, but it improves the quality of the harvest.\n\nAfter the cherries have been collected, the seeds must be separated from the fruit. Two common methods are used. In the washed method, the fruit is removed with water before the seeds are dried. In the natural method, whole cherries are dried first, and the dry fruit is removed later. Each method affects the final flavor.\n\nThe dried seeds, now called green coffee, are packed and transported to roasting centers. There they are heated at carefully controlled temperatures. As the beans are roasted, their color changes, water is released, and new aromas are produced. A light roast is stopped earlier than a dark roast. Contrary to what many people think, a darker bean does not necessarily contain more caffeine.\n\nOnce roasting has been completed, the coffee is cooled quickly so that the process does not continue. It may be sold as whole beans or ground into smaller particles. The grind is chosen according to the preparation method: a coarse grind is often used for a French press, while espresso requires a finer grind.\n\nFinally, hot water is passed through or mixed with the ground coffee. Temperature, time, and the amount of coffee must be balanced. If the water is too hot or the contact is too long, unwanted bitter flavors can be extracted. If the contact is too short, the drink may taste weak. The familiar cup therefore depends on a chain of decisions made by farmers, processors, roasters, and the person who prepares it.`,
      questions: [
        { prompt: "Why are some coffee cherries picked by hand?", answer: "So unripe fruit can remain on the plant and the harvest quality improves." },
        { prompt: "What is the difference between the washed and natural methods?", answer: "In the washed method the fruit is removed before drying; in the natural method whole cherries are dried first." },
        { prompt: "Which three factors must be balanced during preparation?", answer: "Temperature, time, and the amount of coffee." },
      ],
    },
    listening: {
      title: "Reportagem: reparação em vez de substituição",
      duration: "Reportagem de cerca de 3 minutos",
      instructions: "Ouve primeiro a ideia geral. Na segunda audição, procura exemplos, números e a conclusão da reportagem.",
      script: `Reporter: In a small workshop behind the central market, broken phones, lamps, and kitchen machines are being given a second life. The workshop was opened two years ago by engineer Rosa Martins and three of her former students. Their goal is simple: repair products that would otherwise be thrown away, while teaching practical skills to young people.\n\nRosa Martins: Many devices are replaced when only one inexpensive part has failed. A screen may be cracked, a battery may be old, or a cable may have stopped working. If the right information and tools are available, the product can often be repaired. But some modern products are designed in a way that makes even a simple repair difficult.\n\nReporter: The workshop receives around forty objects every week. Each object is examined before a price is agreed. If a repair cannot be completed, the customer is not charged for the work. Useful parts are removed and sorted, and the remaining material is sent to an approved recycling center.\n\nStudent: When I started, I had never used a soldering iron. During the first month, we were taught to recognize components and to work safely. Now I can replace a charging port by myself. The most important thing I have learned is that we must not guess. We test the device, identify the cause, and only then make a decision.\n\nReporter: Not everyone agrees that repair is always the best choice. A store manager told us that some old machines use so much electricity that a new efficient model may be better in the long term. Rosa accepts this point, but says the environmental cost of producing a new item must also be considered.\n\nRosa Martins: We are not saying that every object must be saved. We are saying that replacement should not be automatic. First, the real problem must be understood.\n\nReporter: Next month, a free course will be offered to twenty local residents. Places can be reserved online. The project is also being studied by two other towns, where similar workshops may be opened next year.`,
      questions: [
        { prompt: "What are the workshop's two goals?", answer: "To repair products that would be discarded and to teach practical skills to young people." },
        { prompt: "What happens if an object cannot be repaired?", answer: "The customer is not charged; useful parts are sorted and the rest goes to an approved recycling center." },
        { prompt: "Why might replacement sometimes be reasonable?", answer: "Some old machines use so much electricity that an efficient new model may be better in the long term." },
      ],
    },
    pronunciation: {
      title: "O acento na família de palavras",
      instructions: "Ouve as três palavras. O som e o acento mudam dentro da mesma família. Repete cada uma sem avaliação de exame.",
      examples: [
        { en: "PHOtograph", guide: "FÓU-tô-gráf", note: "O acento cai na primeira sílaba." },
        { en: "phoTOgraphy", guide: "fâ-TÓ-grâ-fi", note: "O acento passa para TO." },
        { en: "photoGRAphic", guide: "fóu-tâ-GRÁ-fik", note: "O acento passa para GRA." },
      ],
    },
    writing: [{ id: "process", title: "Descrever um processo", prompt: "Descreve como o café é feito ou explica outro processo que conheces bem. Usa a voz passiva quando quem faz a ação não é o foco e organiza as etapas.", minWords: 140, maxWords: 220, source: "Usa a leitura desta classe como fonte: colheita → separação das sementes → secagem → torra → moagem → preparação." }],
    mediation: {
      title: "Explicar um processo",
      prompt: "Lê o texto português e explica o processo em inglês, mantendo a ordem e as condições importantes.",
      source: "Para redefinir a palavra-passe, abra a página de entrada e escolha «Esqueci a palavra-passe». Será enviada uma ligação para o e-mail registado. A ligação só pode ser usada uma vez e deixa de funcionar depois de trinta minutos. Se a mensagem não aparecer, verifique a pasta de lixo eletrónico. Depois de criar a nova palavra-passe, a sessão nos outros aparelhos será encerrada.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Explicar como algo funciona", goal: "Explica como funciona um aparelho, serviço ou processo que conheces bem. Organiza as etapas e responde a perguntas.", opening: "Choose something you know well. How does it work, step by step?" },
  },
  {
    classNumber: 14,
    title: "Hipóteses e o que os outros disseram",
    reading: {
      title: "A decisão de Mara",
      instructions: "Lê o conto. Identifica o dilema, o que as personagens disseram e o que farias no lugar delas.",
      text: `Mara had been offered a place at a university in another state. The course was exactly what she wanted, but her younger brother was recovering from an operation, and she did not want to leave home at that moment.\n\nHer friend Leo said, “This chance may not come again.” Mara replied that she knew, but she asked whether a future opportunity would really be more important than being with her family. Leo admitted that he could not answer for her.\n\nThat evening, Mara spoke to her brother. He told her that he did not want to be the reason she stayed. “If I were you, I would go,” he said. “I'll miss you, but you can call me every day.”\n\nMara wished the decision were easier. If only she could study and remain at home. She asked her aunt what she would do. Her aunt warned her not to choose only out of guilt, but she also suggested asking the university about the first semester online.\n\nThe next morning, Mara called the admissions office. The assistant explained that most classes had to be attended in person, though a small number could be taken remotely. Mara asked whether she could begin in January instead. The assistant said she would need to send a formal request by Friday.\n\nWhen Mara hung up, she felt nervous but less confused. There was no perfect answer. If she went in August, she would worry about her brother. If she delayed, she might lose her place. She sat down with her family and explained what she had learned. Her mother suggested that Mara should choose the option she could defend honestly, rather than the one that would please everybody.\n\nMara decided to request the January start. If the university refused, she would go in August. If it accepted, she would help at home for another four months. For the first time that week, the future looked uncertain but possible.`,
      questions: [
        { prompt: "What was Mara's dilemma?", answer: "She wanted to accept a university place but also wanted to help her brother during his recovery." },
        { prompt: "What did her brother and aunt say?", answer: "Her brother said she should go; her aunt warned against choosing from guilt and suggested asking about online study." },
        { prompt: "What solution did Mara choose?", answer: "She requested a January start, with August as her alternative if the request was refused." },
      ],
    },
    listening: {
      title: "Entrevista: uma escolha difícil",
      duration: "Entrevista de cerca de 4 minutos",
      instructions: "Ouve a entrevista. Distingue as palavras exatas das ideias que o entrevistador reformula.",
      script: `Interviewer: Today we are talking with Daniel Okafor, who changed careers after working for twelve years in banking. Daniel, what made you consider a different life?\nDaniel: I had a good salary and friendly colleagues, so people assumed I was happy. But I would come home exhausted and ask myself whether I could do the same work for another twenty years. I wished I had more contact with people and less time in front of spreadsheets.\nInterviewer: You once said that the hardest part was not learning a new profession. Could you explain what you meant?\nDaniel: Yes. The hardest part was admitting that I wanted to leave. My father had told me for years that banking was a safe career. I thought he would be disappointed. He surprised me. He said that safety was not only about money; it was also about having a life you could continue.\nInterviewer: So he supported the change immediately?\nDaniel: Not exactly. He warned me not to resign without a plan. He asked if I had saved enough money and whether I understood how long the training would take. Those were fair questions. If I had quit immediately, I would have created a much harder situation for myself.\nInterviewer: You trained as a paramedic. What was that like?\nDaniel: It was demanding. I studied at night and continued working during the day for eighteen months. My colleagues covered some shifts for me, and I promised I would help them in return. There were moments when I thought I could not finish. If only there had been more hours in the day.\nInterviewer: Some listeners might think you regret leaving a secure job.\nDaniel: I would say that I regret waiting so long, not leaving. The new work can be physically and emotionally difficult, but I feel useful in a different way. I am not suggesting that everyone should do what I did.\nInterviewer: What advice would you give to someone in your old position?\nDaniel: First, ask yourself what exactly is wrong. It might be the profession, or it might be one particular workplace. Then speak to people who actually do the job you want. They can tell you things that a website cannot. Finally, prepare for the practical problems before making an announcement.\nInterviewer: And if they are afraid of disappointing their family?\nDaniel: Explain the plan, not only the dream. People may disagree with you, but they are more likely to listen when they see that you have thought about the risks. I told my father that I was not asking him to approve every decision. I was asking him to understand why it mattered to me.\nInterviewer: Daniel Okafor, thank you for sharing your experience.\nDaniel: Thank you. I hope it helps someone make a careful, honest choice.`,
      questions: [
        { prompt: "What did Daniel say was the hardest part?", answer: "Admitting that he wanted to leave banking, not learning the new profession." },
        { prompt: "How did his father respond?", answer: "He offered some support but warned Daniel not to resign without savings and a practical plan." },
        { prompt: "What advice does Daniel give?", answer: "Identify the real problem, speak to people doing the desired job, prepare for practical risks, and explain the plan." },
      ],
    },
    pronunciation: {
      title: "Formas fracas na fala",
      instructions: "Ouve a forma completa e depois a forma natural da conversa. Repete sem transformar a fala em escrita formal.",
      examples: [
        { en: "I would go", guide: "ai-UD góu", note: "Would costuma ser muito fraco." },
        { en: "I'd go", guide: "áid góu", note: "A contração soa como uma única unidade." },
        { en: "Could you repeat that?", guide: "câ-djâ ri-PÍT dát", note: "Could you pode juntar-se como cudja." },
      ],
    },
    writing: [{ id: "reported-conversation", title: "Recontar uma conversa", prompt: "Escreve uma conversa curta e depois reconta-a em discurso indireto. Inclui afirmações, uma pergunta e um pedido ou ordem.", minWords: 130, maxWords: 220, source: "Podes usar a conversa de Mara com a família na leitura desta classe." }],
    mediation: {
      title: "Contar o que outra pessoa disse",
      prompt: "Explica em inglês o conteúdo da conversa. Usa discurso indireto quando contares as falas.",
      source: "A Ana disse ao irmão que não podia viajar em agosto porque o curso dela começava na mesma semana. Ele perguntou se ela podia adiar a viagem até setembro. A Ana pediu-lhe que confirmasse o preço do hotel antes de fazer a reserva e prometeu responder na sexta-feira.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Dilemas", goal: "Explora um dilema. Explica o que farias, porquê e como reagirias a outra possibilidade.", opening: "What would you do if you had to choose between a dream opportunity and staying close to your family?" },
  },
  {
    classNumber: 15,
    title: "Argumentar e convencer",
    reading: {
      title: "Uma opinião: quatro dias de trabalho",
      instructions: "Lê o texto de opinião. Identifica a tese, os argumentos a favor, as objeções e a conclusão.",
      text: `A four-day working week is often presented as either a simple solution to modern stress or an unrealistic benefit for a small group of office workers. Both descriptions are too limited. The useful question is not whether every organization can close for an extra day, but whether some can produce the same value with better-organized time.\n\nSupporters argue that shorter weeks could reduce exhaustion and help companies keep experienced staff. Firstly, many meetings are long because they are scheduled by habit rather than necessity. Moreover, employees who have more time to recover may concentrate better when they return. A company that removes unnecessary interruptions might therefore improve both well-being and performance.\n\nNevertheless, the proposal has clear limits. Hospitals, transport systems, and small shops cannot simply offer fewer services without consequences for the public. If employees work the same number of hours in four longer days, the change may even increase tiredness. It would also be unfair to celebrate a policy that benefits office staff while ignoring people whose wages depend on additional shifts.\n\nDespite these objections, dismissing every experiment would be a mistake. A trial could measure customer service, output, sickness, overtime, and staff satisfaction. Such evidence would be more useful than slogans. On the other hand, a company should not introduce a trial merely to appear modern. Workers need to participate in designing it, and the results must be reported honestly even when they are disappointing.\n\nIn conclusion, the four-day week should be treated as a question of organization, not ideology. Where the same service can be maintained with reasonable hours, a carefully evaluated trial deserves consideration. Where it cannot, other forms of flexibility may be more appropriate. To sum up, the goal should be better work, not a fashionable timetable.`,
      questions: [
        { prompt: "What is the writer's central position?", answer: "A four-day week can be worth testing where service and reasonable hours can be maintained, but it is not suitable everywhere." },
        { prompt: "Which objections are recognized?", answer: "Essential services cannot simply reduce availability, longer days may increase tiredness, and shift workers may be excluded." },
        { prompt: "What should a trial measure?", answer: "Customer service, output, sickness, overtime, and staff satisfaction." },
      ],
    },
    listening: {
      title: "Debate de rádio: telemóveis na escola",
      duration: "Debate de cerca de 5 minutos",
      instructions: "Ouve as duas posições. Regista argumentos, concessões e respostas; não procures apenas quem ‘ganhou’.",
      script: `Host: Should secondary schools ban phones throughout the school day? Our guests are teacher Helen Brooks and youth researcher Mark Ellis. Helen, why do you support a complete ban?\nHelen: I see the value of technology, but the classroom is not the only place affected. Students tell me that a lesson can be calm while the corridor is full of conflict caused by messages. Even though a phone may be used for research, the constant possibility of checking it reduces attention. I am not convinced that telling teenagers to have more self-control is enough.\nMark: That's true; however, a complete ban may hide the problem instead of teaching students to manage it. Young people will have phones outside school. We should help them understand when a device is useful and when it becomes harmful.\nHost: Mark, would you allow phones during lessons?\nMark: Only when the teacher has a specific reason. A blanket rule at all times is where I disagree. Students may need to contact a parent about transport or health. Some use accessibility tools that are installed on their phones. If we ignore those cases, the policy could create new barriers.\nHelen: Let me put it another way. I am not arguing that students should be unable to reach their families. A school can keep a telephone at the office and provide other accessibility devices. What makes you think the same student needs a personal phone in every social space?\nMark: Not every student does. Fair enough. But asking a school to buy a separate device for each need may be unrealistic. In some areas, the phone is the only reliable computer a family owns. Due to that inequality, a ban could affect poorer students more strongly.\nHelen: I accept that resources matter. Nevertheless, we cannot use unequal access as a reason to tolerate distraction for everyone. The school should invest in shared computers. In my experience, face-to-face conversation improved when phones were kept in locked pouches. Students were initially angry; as a result, teachers expected the experiment to fail. After six weeks, however, many students said they felt relieved.\nMark: It is important that the students themselves reported a benefit. I would want to see whether that result continued for a full year and whether conflicts moved online after school. A policy can appear successful because we measure only the easiest thing.\nHost: Is there any common ground?\nHelen: Yes. I agree that digital habits must be taught explicitly. Rules alone are not an education.\nMark: And I agree that classrooms need protected periods without personal notifications. My concern is with a rule that makes no distinction between lessons, emergencies, and every break.\nHost: So both of you support some limits but disagree about their extent. Helen, what would a fair trial look like?\nHelen: Keep phones out of classrooms for one term, provide clear ways to contact families, and ask students and teachers for evidence before and after.\nMark: I could support that if the trial also examined access to learning tools and the experiences of students with different needs. We should publish the negative findings too.\nHost: Thank you both. The debate is not simply for or against technology. It is about what kind of attention, independence, and equality a school wants to promote.`,
      questions: [
        { prompt: "Why does Helen support a complete ban?", answer: "She believes phones affect attention and behavior beyond the classroom and that self-control alone is insufficient." },
        { prompt: "Which exceptions and inequalities does Mark mention?", answer: "Family contact, health, accessibility tools, and students whose phone is their only reliable computer." },
        { prompt: "What common ground do they reach?", answer: "Both support some protected phone-free time and explicit teaching about digital habits, with evidence from a fair trial." },
      ],
    },
    pronunciation: {
      title: "Acento para contraste",
      instructions: "Ouve a mesma frase com palavras diferentes destacadas. Repete e repara como o significado muda.",
      examples: [
        { en: "I didn't say SHE took it", guide: "ai DÍ-dânt sâi CHI túk it", note: "Contrasta com outra pessoa: ela, não outra." },
        { en: "I didn't SAY she took it", guide: "ai DÍ-dânt SÂI chi túk it", note: "Nega o verbo: disseste, não sugeriste." },
        { en: "I didn't say she TOOK it", guide: "ai DÍ-dânt sâi chi TÚK it", note: "Contrasta a ação: tirou, não pediu emprestado." },
      ],
    },
    writing: [{ id: "opinion-essay", title: "Ensaio a favor e contra", prompt: "Defende uma posição sobre telemóveis na escola ou semana de quatro dias. Apresenta argumentos a favor e contra, reconhece uma objeção e conclui.", minWords: 200, maxWords: 200 }],
    mediation: {
      title: "Resumir uma posição",
      prompt: "Explica em inglês os dois lados deste debate português. Não escolhas um lado; conserva a concessão final.",
      source: "A direção da escola defende que os telemóveis devem ficar guardados durante as aulas porque as notificações prejudicam a concentração. Alguns pais concordam, mas receiam não conseguir contactar os filhos numa emergência. Os alunos aceitam desligar os aparelhos nas aulas, embora queiram usá-los nos intervalos para pesquisar e combinar trabalhos. No fim, todos aceitaram testar a regra durante um mês e avaliar os resultados antes de decidir.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Debate com correção", goal: "Defende uma opinião, discorda com educação, responde a objeções e reconhece um ponto válido do outro lado.", opening: "Should students be allowed to use their phones during school breaks? Take a position and defend it." },
  },
];
