import type { SkillClass } from "./spec";

const archive = (id: string, file: string) => `https://archive.org/download/${id}/${file}`;
const source = (id: string) => `https://archive.org/details/${id}`;

export const SKILL_CLASSES_16_24: SkillClass[] = [
  {
    classNumber: 16,
    title: "Trabalho, estudo e notícias",
    reading: {
      title: "Anúncio de emprego e notícia económica",
      instructions: "Lê os dois textos. Compara a linguagem do anúncio com a da notícia e identifica números que sustentam cada informação.",
      text: `CUSTOMER SUPPORT SPECIALIST\n\nA growing software company is seeking a full-time Customer Support Specialist for its Chicago office. The successful candidate will respond to customer questions, document technical problems, and work closely with the product team. We are looking for clear written communication, patience, and at least two years of relevant experience. Experience with subscription services is desirable but not required. The position offers health insurance and two weeks of paid vacation. Please submit a résumé and a brief cover letter explaining why your skills match the role. Applications will be reviewed until June 28.\n\nLOCAL BUSINESSES REPORT SLOWER GROWTH\n\nA survey of 420 small businesses showed a modest increase in sales during the first quarter, but the rate of growth decreased to 1.8 percent, compared with 3.4 percent in the previous quarter. Approximately one third of the companies said higher transport costs had reduced their profits. Hiring remained stable, although some employers reported difficulty finding experienced staff. Sales at restaurants peaked in March, while retail dropped slightly during the same month. Economists warned that a single quarter does not establish a long-term trend, but they expect costs and consumer confidence to remain important throughout the year.`,
      questions: [
        { prompt: "Which qualifications are required and which are only desirable?", answer: "Clear communication, patience, and two years of relevant experience are sought; subscription-service experience is desirable but not required." },
        { prompt: "What happened to sales growth?", answer: "It decreased from 3.4 percent to 1.8 percent, while overall sales still increased modestly." },
        { prompt: "Why do economists advise caution?", answer: "One quarter does not establish a long-term trend." },
      ],
    },
    listening: {
      title: "Gravação humana: Christianity and Culture",
      duration: "27 min 59 s · pratica os primeiros 5 minutos",
      instructions: "Ouve os primeiros cinco minutos da gravação real de domínio público. Regista o tema, a tese e os exemplos usados para a apoiar, como farias num noticiário ou comentário informativo.",
      recording: {
        url: archive("snf081_2104_librivox", "snf081_christianityculture_machen_itd.mp3"),
        title: "Christianity and Culture — Short Nonfiction Collection, Vol. 081",
        creator: "J. Gresham Machen · leitura humana LibriVox",
        sourceUrl: source("snf081_2104_librivox"),
      },
      questions: [
        { prompt: "What central relationship does the speaker examine?", answer: "The relationship between Christian faith and wider culture." },
        { prompt: "Which claim or example would you report in a short summary?", answer: "Resposta pessoal: identifica uma ideia apresentada nos primeiros cinco minutos e o exemplo que a acompanha." },
      ],
    },
    writing: [
      { id: "cover-letter", title: "Cover letter", prompt: "Escreve uma carta de apresentação para o anúncio desta classe. Explica a experiência, as competências relevantes e o interesse na função. Não incluas fotografia, idade nem estado civil.", minWords: 180, maxWords: 260 },
      { id: "formal-email", title: "E-mail formal", prompt: "Escreve um e-mail formal a um recrutador para confirmar uma entrevista, referir o documento anexo e colocar uma pergunta profissional.", minWords: 90, maxWords: 140 },
    ],
    mediation: {
      title: "Resumir uma notícia",
      prompt: "Resume em inglês a informação essencial da notícia portuguesa, mantendo os números e a incerteza da conclusão.",
      source: "Uma pesquisa com 420 pequenas empresas mostrou que as vendas aumentaram 1,8% no primeiro trimestre, menos do que os 3,4% registados no período anterior. Cerca de um terço das empresas disse que os custos de transporte reduziram os lucros. A contratação permaneceu estável. Os economistas alertaram que três meses não bastam para confirmar uma tendência, mas esperam que os custos e a confiança dos consumidores continuem a influenciar o resto do ano.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Entrevista de emprego", goal: "Faz uma entrevista em inglês. Apresenta-te, descreve competências e experiência, fala de uma dificuldade e pergunta sobre a função.", opening: "Thank you for coming. Tell me about yourself and why you are interested in this position." },
  },
  {
    classNumber: 17,
    title: "Entender o inglês falado de verdade",
    reading: {
      title: "Transcrição comparada: A Scandal in Bohemia",
      instructions: "Lê o início do conto original. Depois ouve os primeiros dez minutos da gravação e compara o ritmo, a fala reduzida e a entoação.",
      text: `To Sherlock Holmes she is always the woman. I have seldom heard him mention her under any other name. In his eyes she eclipses and predominates the whole of her sex. It was not that he felt any emotion akin to love for Irene Adler. All emotions, and that one particularly, were abhorrent to his cold, precise but admirably balanced mind. He was, I take it, the most perfect reasoning and observing machine that the world has seen, but as a lover he would have placed himself in a false position. He never spoke of the softer passions, save with a gibe and a sneer. They were admirable things for the observer—excellent for drawing the veil from men's motives and actions. But for the trained reasoner to admit such intrusions into his own delicate and finely adjusted temperament was to introduce a distracting factor which might throw a doubt upon all his mental results. Grit in a sensitive instrument, or a crack in one of his own high-power lenses, would not be more disturbing than a strong emotion in a nature such as his.\n\nI had seen little of Holmes lately. My marriage had drifted us away from each other. My own complete happiness, and the home-centred interests which rise up around the man who first finds himself master of his own establishment, were sufficient to absorb all my attention, while Holmes, who loathed every form of society with his whole Bohemian soul, remained in our lodgings in Baker Street, buried among his old books, and alternating from week to week between cocaine and ambition, the drowsiness of the drug, and the fierce energy of his own keen nature.`,
      source: { label: "Arthur Conan Doyle, The Adventures of Sherlock Holmes (domínio público)", url: "https://www.gutenberg.org/ebooks/1661" },
      questions: [
        { prompt: "Why does Holmes admire Irene Adler without being presented as in love?", answer: "He values her exceptional effect on his reasoning and observation, while the narrator describes emotion as a distraction for him." },
        { prompt: "How has Watson's life changed?", answer: "His marriage and home interests have absorbed his attention and separated him from Holmes." },
      ],
    },
    listening: {
      title: "A Scandal in Bohemia — episódio real",
      duration: "57 min 54 s no total · pratica os primeiros 10 minutos",
      instructions: "Ouve os primeiros dez minutos sem acompanhar o texto. Volta ao início com a transcrição e repara em palavras que se juntam, sons reduzidos e mudanças de tom.",
      recording: {
        url: archive("adventures_sherlockholmes_1007_librivox", "adventuresherlockholmes_01_doyle_64kb.mp3"),
        title: "The Adventures of Sherlock Holmes — A Scandal in Bohemia",
        creator: "Arthur Conan Doyle · leitura humana LibriVox",
        sourceUrl: source("adventures_sherlockholmes_1007_librivox"),
      },
      transcript: "Usa o início do conto na atividade de Leitura como apoio para os primeiros minutos. A gravação continua além desse excerto.",
      questions: [
        { prompt: "What contrast does Watson make between himself and Holmes?", answer: "Watson is absorbed by marriage and home life, while Holmes remains independent and focused on his work and ambitions." },
        { prompt: "Which spoken features became easier after comparing audio and text?", answer: "Resposta pessoal: identifica ligações, reduções ou mudanças de entoação que notaste." },
      ],
    },
    writing: [{ id: "episode-summary", title: "Resumo de um episódio", prompt: "Resume em inglês o que aconteceu nos primeiros dez minutos da gravação ou num episódio de uma série que conheças. Distingue acontecimentos de opiniões das personagens.", minWords: 150, maxWords: 220 }],
    mediation: {
      title: "Explicar um enredo",
      prompt: "Resume em inglês a situação apresentada neste texto português. Conserva a intenção das personagens, sem traduzir cada frase isoladamente.",
      source: "O narrador explica que já não vê o seu velho amigo com tanta frequência porque se casou e passa mais tempo em casa. O amigo, que evita a vida social, continua a morar no antigo apartamento e dedica-se ao trabalho. Embora os seus hábitos sejam muito diferentes, o narrador ainda demonstra admiração e afeto por ele.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Comentar um filme ou série", goal: "Comenta um filme, episódio ou série. Resume sem contar tudo, descreve o tom e defende a tua opinião.", opening: "What movie or series have you watched recently, and what did you think of it?" },
  },
  {
    classNumber: 18,
    title: "Frases complexas e ênfase",
    reading: {
      title: "Artigo de revista: a cidade que aprendeu a ouvir",
      instructions: "Lê por alto e depois procura o que o autor sugere sem declarar diretamente. Algumas respostas exigem inferência.",
      text: `Having spent years complaining about noise, the residents of Bellwether did not expect silence to become their town's main attraction. It happened gradually. First, the busiest street was closed to private cars on Sunday mornings. Then the library courtyard was planted with trees. Finally, a local acoustic engineer persuaded the town council to measure sound rather than simply respond to complaints.\n\nThe measurements surprised almost everyone. The loudest places were not always the ones residents had named. A small delivery road, rarely mentioned at public meetings, produced higher peaks than the central square. What people reacted to was not only volume but unpredictability: a motorbike accelerating, a metal shutter falling, a bottle breaking late at night. Rarely did a constant, gentle sound provoke the same anger.\n\nThe engineer, Lena Ortiz, proposed a series of modest changes. Delivery hours were altered, rubber bumpers were fitted to public bins, and a weekly street market was moved away from hospital rooms. Not only did these measures reduce the sharpest noises, they also showed residents that their experience had been taken seriously. “People don't want the town to be dead,” Ortiz said. “They want to know that sound has a purpose and that someone is responsible when it becomes harmful.”\n\nThere were objections. Shop owners feared that changing delivery times would raise costs. Young musicians argued that the language of quietness could become an excuse to remove street performance. A café manager asked whether visitors would really travel to a town merely because it was less noisy. Only then did the council acknowledge that the project was not about eliminating sound but deciding which sounds belonged in shared spaces.\n\nA summer festival offered a test. Rather than cancelling concerts, organizers moved the main stage behind a row of buildings that blocked some of the sound. Small performances were scheduled in courtyards, and signs directed visitors toward them. Restaurants extended tables into the pedestrian street, where conversation could be heard without competing with engines. The festival was louder in some places than an ordinary Sunday, yet fewer complaints were received.\n\nThe reason why may be psychological as much as physical. People tolerate, and often enjoy, sound they have chosen to approach. A concert advertised for eight o'clock does not feel like an invasion in the same way as an unexpected alarm at three in the morning. It is not the number of decibels alone that determines whether a sound becomes noise.\n\nLocal businesses gradually changed their opinion. The town's tourism office began promoting “quiet weekends,” which included guided walks, concerts, and time in the library courtyard. Visitors did not come for absolute silence. They came for birdsong in the morning, music in a courtyard, and the ability to talk at dinner. The café manager who had questioned the idea now says that guests stay longer, although she admits that other changes may have helped too.\n\nNot every problem has disappeared. New apartments are being built near the delivery road, and future residents may be less tolerant than the workers who use it during the day. The cheapest way to reduce disturbance would be to close the road at night, but this would move traffic past a school. A better solution may require a new route, which the town cannot yet afford.\n\nBellwether's experience does not provide a universal formula. It suggests, instead, that managing sound is a form of negotiation. Technical measurements matter, but so do timing, expectation, and trust. The most successful changes were those that preserved activity while reducing conflict.\n\nWhat I find most revealing is the change in public conversation. Residents no longer say only that the town is “too loud.” They identify a sound, a place, and a time. That precision makes disagreement more useful. A complaint can become a design problem, and a design problem can have more than one answer.\n\nThe council plans to review the project next spring. Whether the town becomes quieter overall may be less important than whether its residents continue to listen to one another.`,
      questions: [
        { prompt: "Why did the measurements surprise residents?", answer: "The loudest peaks came from a little-discussed delivery road, and unpredictability mattered as much as volume." },
        { prompt: "What does the festival suggest about people's tolerance of sound?", answer: "People accept more sound when they choose it, expect it, and understand its purpose." },
        { prompt: "What does the author imply is the project's deepest achievement?", answer: "Residents learned to describe conflict precisely and negotiate, not merely to lower measured noise." },
      ],
    },
    listening: {
      title: "The Time Machine — capítulo humano",
      duration: "13 min 48 s · capítulo 2",
      instructions: "Ouve o capítulo real. Observa pausas, frases longas, personagens e mudanças de entoação. Podes parar e retomar, mas evita ler antes da primeira audição.",
      recording: {
        url: archive("time_machine_ms_librivox", "timemachine_02_wells_64kb.mp3"),
        title: "The Time Machine (version 2) — Chapter 02",
        creator: "H. G. Wells · leitura humana LibriVox",
        sourceUrl: source("time_machine_ms_librivox"),
      },
      questions: [
        { prompt: "How does the reader's delivery change when characters react?", answer: "Resposta pessoal: identifica uma mudança de velocidade, pausa ou entoação e o efeito que produz." },
        { prompt: "Which attitudes toward the Time Traveller's claim can you infer?", answer: "Os convidados mostram uma mistura de curiosidade, ceticismo e desconforto." },
      ],
    },
    writing: [{ id: "argumentative-essay", title: "Ensaio argumentativo", prompt: "Escreve um ensaio sobre um espaço público silencioso, tecnologia e privacidade, ou outro tema que dominas. Usa frases de ênfase, estruturas variadas e reconhece uma posição contrária.", minWords: 250, maxWords: 250 }],
    mediation: {
      title: "Explicar uma posição e as suas condições",
      prompt: "Resume em inglês o argumento português. Conserva a posição principal, a concessão e a condição final.",
      source: "O autor defende que os concertos ao ar livre devem continuar, mas não no mesmo local todas as semanas. Ele reconhece que a música atrai visitantes e ajuda os restaurantes, embora os moradores próximos se queixem do ruído à noite. Em vez de proibir os eventos, propõe alternar os locais, limitar o volume depois das 22h e consultar os moradores antes de publicar o calendário. Se essas medidas não reduzirem os conflitos, o número de concertos deverá ser revisto.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Apresentar e defender uma ideia", goal: "Apresenta uma ideia durante três minutos e defende-a. Usa ênfase, responde a objeções e reformula quando necessário.", opening: "Present one idea you believe could improve your community. What is it, and why does it matter?" },
  },
  {
    classNumber: 19,
    title: "Vocabulário preciso e flexível",
    reading: {
      title: "Divulgação científica: por que dormimos melhor com rotina",
      instructions: "Lê o texto científico e de opinião. Resume as ideias principais e parcialmente parafraseia-as nas respostas.",
      text: `People often describe sleep as a switch: tiredness reaches a certain point, the brain shuts down, and the body recovers. This picture is convenient but misleading. Sleep is an active process organized by interacting systems, and its quality depends not only on how long we remain in bed but also on when and under what conditions we sleep.\n\nOne important system is the circadian rhythm, an internal timing process that follows a cycle of roughly twenty-four hours. Light is its strongest external signal. Morning light tends to move the clock earlier, while strong light late at night can delay it. This does not mean that everyone must wake at the same hour. There are real differences between individuals, and work, health, and family responsibilities also shape sleep patterns.\n\nA second system is sometimes called sleep pressure. The longer a person stays awake, the more pressure generally builds. A late nap can reduce that pressure, making it harder to fall asleep at the usual time. To some extent, this explains why a person who was exhausted all afternoon may feel unexpectedly alert after resting for twenty minutes in the evening.\n\nRoutine helps because it gives these systems predictable signals. Going to bed and getting up at broadly consistent times can make sleepiness arrive more reliably. The claim is not that a perfect schedule guarantees perfect sleep. Stress, pain, caring for young children, night work, and many medical conditions can disrupt even the most disciplined routine. Advice that ignores those realities can become a way of blaming people for problems they do not control.\n\nResearchers also distinguish between feeling rested and performing well. A person may report feeling alert after several short nights while showing slower reactions on a measured task. That gap is one reason scientists are cautious about relying only on personal impressions. On the other hand, a laboratory measurement cannot capture every aspect of a person's daily experience. The strongest conclusions usually come from combining reports, behavior, and physiological information.\n\nTechnology has made sleep easier to measure at home, but easy measurement does not automatically produce accurate interpretation. Watches and phone applications estimate sleep from movement, heart rate, and other indirect signals. They can reveal useful patterns over time. They are less reliable when treated as precise judges of every minute spent in a particular sleep stage. Arguably, the healthiest way to use such devices is to look for broad trends rather than to worry about a single score each morning.\n\nThe idea of “catching up” is similarly complicated. Sleeping longer after a demanding week may reduce some effects of sleep loss. It does not necessarily reverse every consequence immediately, and a very different weekend schedule can make Monday morning harder. A small extension of sleep, combined with a more stable routine, may be more useful than a dramatic change twice a week.\n\nWhat practical conclusion follows? For many adults, a useful starting point is a regular waking time, exposure to daylight, and a period before bed with less stimulation. These are not universal treatments. They are low-risk experiments whose results should be observed without obsession. Someone with persistent insomnia, loud breathing interruptions, severe daytime sleepiness, or another medical concern needs professional assessment rather than another list of sleep tips.\n\nThe public conversation about sleep would benefit from the same precision. Calling one habit “good” or “bad” without context hides important differences. A night shift is not a moral failure. A parent waking for a baby is not practicing poor discipline. Even the ideal duration varies, and the common recommendation for adults is a range rather than a magic number.\n\nSleep research therefore offers two lessons. The first concerns biology: timing and regularity influence how rest is organized. The second concerns communication: scientific advice becomes more helpful when it acknowledges uncertainty and real life. People do not need to be frightened into sleeping. They need information that is specific enough to use and humble enough to trust.`,
      questions: [
        { prompt: "How do the circadian rhythm and sleep pressure differ?", answer: "The circadian rhythm organizes timing and responds strongly to light; sleep pressure generally builds with time awake." },
        { prompt: "What caution does the author give about sleep devices?", answer: "They can show broad trends but should not be treated as precise judges of every minute or sleep stage." },
        { prompt: "Why does the author reject a moral view of sleep habits?", answer: "Health, caring responsibilities, night work, and individual differences can disrupt sleep regardless of discipline." },
      ],
    },
    listening: {
      title: "Documentário humano: The Battle of Stone River",
      duration: "29 min 49 s · gravação humana real",
      instructions: "Ouve por partes, se precisares. Toma notas sobre vocabulário histórico, sequência de acontecimentos e diferença entre factos apresentados e interpretação.",
      recording: {
        url: archive("snf101_2312_librivox", "snf101_battleofstoneriver_kendall_js.mp3"),
        title: "Short Nonfiction Collection, Vol. 101 — The Battle of Stone River",
        creator: "Leitura humana LibriVox",
        sourceUrl: source("snf101_2312_librivox"),
      },
      questions: [
        { prompt: "Which sequence of events can you reconstruct from the recording?", answer: "Resposta pessoal: organiza pelo menos três acontecimentos por ordem e explica a relação entre eles." },
        { prompt: "Which words or descriptions need context rather than word-for-word translation?", answer: "Resposta pessoal: regista uma expressão histórica ou descritiva e explica a ideia com outras palavras." },
      ],
    },
    writing: [{ id: "summary-paraphrase", title: "Resumir e parafrasear", prompt: "Resume o texto sobre sono em inglês sem copiar as frases principais. Depois escolhe uma passagem e explica a mesma ideia com outras palavras.", minWords: 250, maxWords: 350, source: "Usa a leitura desta classe. O resumo deve manter: ritmo circadiano, pressão do sono, limites da tecnologia e aconselhamento com contexto." }],
    mediation: {
      title: "Resumir um texto português em inglês",
      prompt: "Lê o texto em português e apresenta em inglês a tese e os três cuidados principais. Resume; não traduzas frase por frase.",
      source: "A investigadora explica que uma rotina de sono pode ajudar, mas não deve ser apresentada como solução universal. Ela recomenda observar a hora de acordar, a exposição à luz e os padrões ao longo de várias semanas. Também alerta que os relógios inteligentes oferecem estimativas, não diagnósticos. Pessoas com insónia persistente, sonolência grave ou interrupções na respiração devem procurar avaliação profissional. Segundo ela, conselhos que ignoram o trabalho noturno e o cuidado de crianças podem culpar injustamente quem já enfrenta dificuldades.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Discussão sobre um tema abstrato", goal: "Discute tecnologia, saúde, educação ou ambiente com vocabulário preciso. Resume, parafraseia e fala com cautela quando não há certeza.", opening: "Do you think technology generally improves our health, or does it create as many problems as it solves?" },
  },
  {
    classNumber: 20,
    title: "Adaptar o inglês a cada situação",
    reading: {
      title: "Relatório e artigo longo: aprender no trabalho",
      instructions: "Lê como se fosses preparar uma proposta. Identifica objetivo, dados, limites, recomendações e linguagem formal.",
      text: `REPORT ON THE PILOT LEARNING PROGRAM\n\nPurpose\nThis report evaluates a twelve-week learning program introduced for employees in customer support and operations. Its purpose was to determine whether short, scheduled learning sessions could improve performance without reducing service coverage.\n\nMethod\nThirty-six employees were invited to attend one forty-minute session each week. Managers agreed not to schedule meetings during those periods. Participants selected practical topics, including writing clear responses, analyzing customer data, and giving feedback. Attendance and service response times were recorded, and anonymous comments were collected at the end.\n\nFindings\nAverage attendance was 82 percent. Response times remained stable during the pilot, although the small sample and seasonal workload prevent broad conclusions. Most participants said that protecting the time in advance was more useful than providing additional online material. New employees particularly valued demonstrations followed by immediate practice.\n\nSeveral difficulties were identified. Sessions on Friday afternoons were frequently postponed. Some staff were reluctant to ask basic questions in front of managers. In addition, the topics selected by different teams did not always produce a shared standard.\n\nRecommendation\nThe program should continue for another twelve weeks with two changes. First, sessions should be held earlier in the week. Second, a peer facilitator, rather than a direct manager, should lead practical groups. Future evaluation should compare performance with a similar team that does not participate.\n\nOPINION: TRAINING IS NOT A LIBRARY\n\nOrganizations sometimes respond to a skills problem by purchasing access to hundreds of courses. The decision looks generous, but it can avoid the more difficult question: when and how are people expected to learn?\n\nA library of material does not, by itself, create time, confidence, or practice. Employees may know that a useful course exists and still be unable to use it. They may also hide uncertainty when they fear being judged by the person who evaluates their work. Effective programs therefore require more than content. They need protected time, psychological safety, and opportunities to apply one idea to a real task.\n\nThis does not mean that self-directed learning has no value. Independent material becomes powerful when a learner already knows what problem to solve. The most convincing approach may combine freedom with structure: allow employees to choose, but give them a clear hour, a practical goal, and a colleague with whom to discuss the result.\n\nThe success of training should not be measured only by completed courses. A completion certificate shows attendance, not necessarily changed behavior. Better evidence might include clearer customer responses, fewer repeated errors, or a new employee who can perform a task without constant assistance. Such measures are slower and less convenient, but they bring evaluation closer to the purpose of learning.`,
      questions: [
        { prompt: "What does the pilot suggest about protecting time?", answer: "Protected, scheduled sessions were valued more than additional online material, but the small sample limits broad conclusions." },
        { prompt: "Which two changes are recommended?", answer: "Hold sessions earlier in the week and use a peer facilitator instead of a direct manager." },
        { prompt: "Why is course completion an insufficient measure?", answer: "It shows attendance rather than whether behavior or practical performance changed." },
      ],
    },
    listening: {
      title: "Palestra humana: Benjamin Franklin — Introduction",
      duration: "19 min 16 s · ouve 15 minutos e toma notas",
      instructions: "Ouve como numa palestra: toma notas sobre a estrutura, as ideias principais e os exemplos. Depois compara as tuas notas com as perguntas.",
      recording: {
        url: archive("franklin_autobio_gg_librivox", "franklin_00_pine_64kb.mp3"),
        title: "The Autobiography of Benjamin Franklin — Introduction",
        creator: "Benjamin Franklin · leitura humana LibriVox",
        sourceUrl: source("franklin_autobio_gg_librivox"),
      },
      questions: [
        { prompt: "What purposes or qualities does the introduction associate with Franklin's account?", answer: "Resposta de compreensão: identifica o contexto, a finalidade e uma qualidade apresentada na introdução." },
        { prompt: "Which three notes would you use in a short presentation?", answer: "Resposta pessoal: três ideias principais apoiadas por exemplos ou informação da gravação." },
      ],
    },
    writing: [{ id: "report-proposal", title: "Relatório ou proposta", prompt: "Escolhe: avalia um programa de aprendizagem num relatório ou propõe uma melhoria para a tua escola ou trabalho. Usa topic sentence, parágrafos ligados e conclusão.", minWords: 350, maxWords: 350 }],
    mediation: {
      title: "Explicar uma proposta",
      prompt: "Resume em inglês a proposta portuguesa para uma reunião internacional. Mantém objetivo, problemas, alterações e forma de avaliação.",
      source: "A proposta é manter as sessões semanais de aprendizagem durante mais três meses. Como as reuniões de sexta-feira eram adiadas com frequência, as sessões passariam para terça ou quarta. Em vez do chefe direto, um colega experiente orientaria os exercícios, para que os novos funcionários se sentissem mais à vontade para fazer perguntas. A equipa mede a assiduidade e o tempo de resposta, mas reconhece que estes números não provam sozinhos uma melhoria. Por isso, propõe comparar os resultados com outra equipa que não participará no programa.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Apresentação e perguntas", goal: "Apresenta uma proposta durante cinco minutos. Sinaliza as partes, usa persuasão com responsabilidade e responde a perguntas difíceis.", opening: "You have five minutes to present a proposal to improve learning at work. Please begin with your main message." },
  },
  {
    classNumber: 21,
    title: "Humor, ironia e o que não se diz",
    reading: {
      title: "Crónica humorística: uma reunião muito importante",
      instructions: "Lê a crónica. Procura exagero, understatement, humor seco e comentários cujo significado é diferente das palavras.",
      text: `Our office recently held a two-hour meeting to decide how to make meetings shorter. This showed a level of commitment to efficiency that I had previously seen only in people who buy twelve applications to organize their to-do lists.\n\nThe manager opened by saying, “I'll keep this brief.” Forty minutes later, we were still discussing whether the first slide should be blue or a slightly different blue. One colleague suggested that we could use both. Everyone agreed this was an interesting idea, which is office language for “please stop talking.”\n\nThere were, of course, refreshments. A plate of six biscuits was provided for fourteen people. “Help yourself,” said the manager, in a tone that suggested we should also take full responsibility for the international biscuit shortage.\n\nThen came the brainstorming session. We were asked to think outside the box, provided that every idea remained inside the approved budget, the existing software, the company policy, and the box. A junior employee proposed that some information could be sent by e-mail. The room became very quiet. It was a radical suggestion, possibly too advanced for our current level of technology.\n\nAt last, a decision was reached: next Monday we would hold another meeting. This one would focus on action points. I said that was fantastic news. Nobody laughed. In our office, irony is less useful than a diary.\n\nOn my way out, the manager told me, “You're very quiet today.” I explained that I had been practicing my listening skills. He said he appreciated my positive attitude. I am still not entirely sure which of us was joking.`,
      questions: [
        { prompt: "What is ironic about the meeting's purpose and result?", answer: "A two-hour meeting about shorter meetings ends by scheduling another meeting." },
        { prompt: "What does 'That's an interesting idea' imply in this context?", answer: "It can be a polite way of rejecting an idea or asking the speaker to stop." },
        { prompt: "How does the final line leave the humor unresolved?", answer: "Both speakers may be using polite irony, and the narrator deliberately avoids telling us exactly who meant it." },
      ],
    },
    listening: {
      title: "Humor humano: The Canterville Ghost",
      duration: "11 min 05 s · capítulo 1",
      instructions: "Ouve a gravação real. Regista humor, contraste entre personagens, exagero e momentos em que o tom muda o sentido literal.",
      recording: {
        url: archive("thecantervilleghostversion_2_1501_librivox", "thecantervilleghostversion2_01_wilde_64kb.mp3"),
        title: "The Canterville Ghost (version 2) — Chapter 1",
        creator: "Oscar Wilde · leitura humana LibriVox",
        sourceUrl: source("thecantervilleghostversion_2_1501_librivox"),
      },
      questions: [
        { prompt: "How is the American family's attitude contrasted with the expected behavior around a ghost?", answer: "Eles tratam o sobrenatural com praticidade e ceticismo, quando se esperaria medo e respeito." },
        { prompt: "Where does exaggeration or understatement create humor?", answer: "Resposta pessoal: identifica um momento e explica a diferença entre as palavras e a intenção." },
      ],
    },
    writing: [{ id: "humor", title: "Texto curto com humor", prompt: "Escreve uma crónica curta sobre uma situação quotidiana. Usa pelo menos dois recursos: ironia, exagero, understatement, trocadilho, humor seco ou humor sobre ti mesmo.", minWords: 180, maxWords: 260 }],
    mediation: {
      title: "Interpretar entre duas pessoas",
      prompt: "Interpreta para inglês o que a pessoa diz, preservando a ironia educada. Depois explica em inglês a intenção escondida.",
      source: "— A reunião foi muito produtiva. Passámos uma hora a decidir a cor do cartaz e só nos faltou escolher o assunto. Amanhã podemos continuar, se alguém ainda tiver dúvidas sobre o azul.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Contar uma história engraçada", goal: "Conta uma história engraçada, cria uma expectativa e termina com uma surpresa. Responde ao tom e às perguntas do NanoLingo.", opening: "Tell me a funny story about a misunderstanding or an ordinary situation that went wrong." },
  },
  {
    classNumber: 22,
    title: "As variações da língua",
    reading: {
      title: "Conto americano: The Gift of the Magi",
      instructions: "Lê o excerto do conto americano. Repara no registo narrativo, nas escolhas vocabulares e no significado cultural dos presentes.",
      text: `One dollar and eighty-seven cents. That was all. And sixty cents of it was in pennies. Pennies saved one and two at a time by bulldozing the grocer and the vegetable man and the butcher until one's cheeks burned with the silent imputation of parsimony that such close dealing implied. Three times Della counted it. One dollar and eighty-seven cents. And the next day would be Christmas.\n\nThere was clearly nothing to do but flop down on the shabby little couch and howl. So Della did it. Which instigates the moral reflection that life is made up of sobs, sniffles, and smiles, with sniffles predominating.\n\nWhile the mistress of the home is gradually subsiding from the first stage to the second, take a look at the home. A furnished flat at $8 per week. It did not exactly beggar description, but it certainly had that word on the lookout for the mendicancy squad.\n\nIn the vestibule below was a letter-box into which no letter would go, and an electric button from which no mortal finger could coax a ring. Also appertaining thereunto was a card bearing the name “Mr. James Dillingham Young.” The “Dillingham” had been flung to the breeze during a former period of prosperity when its possessor was being paid $30 per week. Now, when the income was shrunk to $20, though, they were thinking seriously of contracting to a modest and unlettered D.\n\nDella finished her cry and attended to her cheeks with the powder rag. She stood by the window and looked out dully at a gray cat walking a gray fence in a gray backyard. Tomorrow would be Christmas Day, and she had only $1.87 with which to buy Jim a present. She had been saving every penny she could for months, with this result. Twenty dollars a week doesn't go far. Expenses had been greater than she had calculated. They always are. Only $1.87 to buy a present for Jim. Her Jim. Many a happy hour she had spent planning for something nice for him. Something fine and rare and sterling—something just a little bit near to being worthy of the honor of being owned by Jim.`,
      source: { label: "O. Henry, The Gift of the Magi (domínio público)", url: "https://www.gutenberg.org/ebooks/7256" },
      questions: [
        { prompt: "Which details show the couple's financial situation?", answer: "Della has only $1.87, counts pennies repeatedly, and Jim's income has fallen from $30 to $20 a week." },
        { prompt: "How does the narrator vary between sympathy and humor?", answer: "Della's desperation is real, but the narrator uses exaggerated descriptions and witty comments about poverty and names." },
      ],
    },
    listening: {
      title: "Fala real e variação: A Connecticut Yankee",
      duration: "19 min 06 s · prefácio",
      instructions: "Ouve a gravação real. Regista diferenças de registo, pronúncia e ritmo. Reconhecer uma variedade não significa imitá-la nem julgá-la.",
      recording: {
        url: archive("connecticutyankee_librivox", "connecticut_yankee_00_twain_64kb.mp3"),
        title: "A Connecticut Yankee in King Arthur's Court — Preface",
        creator: "Mark Twain · leitura humana LibriVox",
        sourceUrl: source("connecticutyankee_librivox"),
      },
      questions: [
        { prompt: "Which features of the reader's delivery differ from careful classroom speech?", answer: "Resposta pessoal: descreve ritmo, vogais, ligações ou entoação sem classificar a variedade como inferior." },
        { prompt: "What expectations does the preface create for the story?", answer: "Apresenta um encontro entre o mundo moderno americano e um passado lendário, com espaço para sátira e contraste cultural." },
      ],
    },
    writing: [{ id: "three-registers", title: "O mesmo texto em três registos", prompt: "Escreve a mesma mensagem em três versões identificadas: formal, neutra e informal. Mantém a informação, mas muda vocabulário, contrações, cumprimentos e abreviações adequadamente.", minWords: 180, maxWords: 300 }],
    mediation: {
      title: "Interpretar com mudança de registo",
      prompt: "Interpreta a mensagem para inglês formal. Depois acrescenta no fim uma versão informal da mesma informação, marcada como INFORMAL.",
      source: "Prezado senhor Martins, venho confirmar que a entrevista foi transferida para quinta-feira às 14h. Informo ainda que a porta principal estará encerrada; por favor, utilize a entrada lateral e apresente um documento de identificação na receção. Caso necessite de outro horário, agradeço que responda até quarta-feira.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Várias pessoas, vários registos", goal: "Conversa primeiro numa situação formal e depois adapta as respostas a uma conversa informal. Reconhece variedades sem caricatura.", opening: "Good afternoon. Could you briefly introduce yourself and explain what brings you here today?" },
  },
  {
    classNumber: 23,
    title: "Literatura, imprensa e pensamento",
    reading: {
      title: "Conto completo: The Story of an Hour",
      instructions: "Lê o conto completo de Kate Chopin. Observa narrador, ponto de vista, símbolos e a diferença entre o que as personagens entendem.",
      text: `Knowing that Mrs. Mallard was afflicted with a heart trouble, great care was taken to break to her as gently as possible the news of her husband's death.\n\nIt was her sister Josephine who told her, in broken sentences; veiled hints that revealed in half concealing. Her husband's friend Richards was there, too, near her. It was he who had been in the newspaper office when intelligence of the railroad disaster was received, with Brently Mallard's name leading the list of “killed.” He had only taken the time to assure himself of its truth by a second telegram, and had hastened to forestall any less careful, less tender friend in bearing the sad message.\n\nShe did not hear the story as many women have heard the same, with a paralyzed inability to accept its significance. She wept at once, with sudden, wild abandonment, in her sister's arms. When the storm of grief had spent itself she went away to her room alone. She would have no one follow her.\n\nThere stood, facing the open window, a comfortable, roomy armchair. Into this she sank, pressed down by a physical exhaustion that haunted her body and seemed to reach into her soul.\n\nShe could see in the open square before her house the tops of trees that were all aquiver with the new spring life. The delicious breath of rain was in the air. In the street below a peddler was crying his wares. The notes of a distant song which some one was singing reached her faintly, and countless sparrows were twittering in the eaves.\n\nThere were patches of blue sky showing here and there through the clouds that had met and piled one above the other in the west facing her window.\n\nShe sat with her head thrown back upon the cushion of the chair, quite motionless, except when a sob came up into her throat and shook her, as a child who has cried itself to sleep continues to sob in its dreams.\n\nShe was young, with a fair, calm face, whose lines bespoke repression and even a certain strength. But now there was a dull stare in her eyes, whose gaze was fixed away off yonder on one of those patches of blue sky. It was not a glance of reflection, but rather indicated a suspension of intelligent thought.\n\nThere was something coming to her and she was waiting for it, fearfully. What was it? She did not know; it was too subtle and elusive to name. But she felt it, creeping out of the sky, reaching toward her through the sounds, the scents, the color that filled the air.\n\nNow her bosom rose and fell tumultuously. She was beginning to recognize this thing that was approaching to possess her, and she was striving to beat it back with her will—as powerless as her two white slender hands would have been.\n\nWhen she abandoned herself a little whispered word escaped her slightly parted lips. She said it over and over under her breath: “free, free, free!” The vacant stare and the look of terror that had followed it went from her eyes. They stayed keen and bright. Her pulses beat fast, and the coursing blood warmed and relaxed every inch of her body.\n\nShe did not stop to ask if it were or were not a monstrous joy that held her. A clear and exalted perception enabled her to dismiss the suggestion as trivial.\n\nShe knew that she would weep again when she saw the kind, tender hands folded in death; the face that had never looked save with love upon her, fixed and gray and dead. But she saw beyond that bitter moment a long procession of years to come that would belong to her absolutely. And she opened and spread her arms out to them in welcome.\n\nThere would be no one to live for during those coming years; she would live for herself. There would be no powerful will bending hers in that blind persistence with which men and women believe they have a right to impose a private will upon a fellow-creature. A kind intention or a cruel intention made the act seem no less a crime as she looked upon it in that brief moment of illumination.\n\nAnd yet she had loved him—sometimes. Often she had not. What did it matter! What could love, the unsolved mystery, count for in face of this possession of self-assertion which she suddenly recognized as the strongest impulse of her being!\n\n“Free! Body and soul free!” she kept whispering.\n\nJosephine was kneeling before the closed door with her lips to the keyhole, imploring for admission. “Louise, open the door! I beg; open the door—you will make yourself ill. What are you doing, Louise? For heaven's sake open the door.”\n\n“Go away. I am not making myself ill.” No; she was drinking in a very elixir of life through that open window.\n\nHer fancy was running riot along those days ahead of her. Spring days, and summer days, and all sorts of days that would be her own. She breathed a quick prayer that life might be long. It was only yesterday she had thought with a shudder that life might be long.\n\nShe arose at length and opened the door to her sister's importunities. There was a feverish triumph in her eyes, and she carried herself unwittingly like a goddess of Victory. She clasped her sister's waist, and together they descended the stairs. Richards stood waiting for them at the bottom.\n\nSome one was opening the front door with a latchkey. It was Brently Mallard who entered, a little travel-stained, composedly carrying his grip-sack and umbrella. He had been far from the scene of accident, and did not even know there had been one. He stood amazed at Josephine's piercing cry; at Richards' quick motion to screen him from the view of his wife.\n\nBut Richards was too late.\n\nWhen the doctors came they said she had died of heart disease—of joy that kills.`,
      source: { label: "Kate Chopin, The Story of an Hour (domínio público)", url: "https://www.gutenberg.org/ebooks/160" },
      questions: [
        { prompt: "How does the open window function as a symbol?", answer: "A janela abre para a primavera e para a possibilidade de uma vida autónoma, contrastando com a repressão do quarto e do casamento." },
        { prompt: "Why is the doctors' final explanation ironic?", answer: "Eles interpretam a morte como alegria pelo regresso do marido, mas o leitor conhece a perda súbita da liberdade que ela acabara de imaginar." },
        { prompt: "How does the narrator avoid making Louise's feelings simple?", answer: "Ela chora, ama o marido às vezes e reconhece a ternura dele, mas também descobre uma alegria intensa na autonomia." },
      ],
    },
    listening: {
      title: "Literatura humana: Leaves of Grass — Book 1",
      duration: "29 min 58 s · poesia e prosa humana real",
      instructions: "Ouve a gravação por partes. Regista ritmo, repetição, imagens e a relação entre voz individual e experiência coletiva.",
      recording: {
        url: archive("leaves_of_grass_librivox", "leaves_01_whitman_64kb.mp3"),
        title: "Leaves of Grass — Book 1",
        creator: "Walt Whitman · leitura humana LibriVox",
        sourceUrl: source("leaves_of_grass_librivox"),
      },
      questions: [
        { prompt: "How do repetition and rhythm shape the spoken poem?", answer: "Resposta pessoal: identifica uma repetição e explica como cria unidade, ênfase ou avanço." },
        { prompt: "Which image or idea connects the individual to a wider community?", answer: "Resposta de interpretação apoiada por uma linha ou imagem da gravação." },
      ],
    },
    writing: [
      { id: "literary-opinion", title: "Crítica literária ou artigo de opinião", prompt: "Escreve uma crítica de The Story of an Hour ou um artigo de opinião sobre liberdade e expectativas sociais. Apoia a interpretação com pormenores do texto.", minWords: 500, maxWords: 500 },
      { id: "three-source-synthesis", title: "Síntese de três fontes", prompt: "Junta as três fontes abaixo num único texto coerente. Compara-as, reconhece uma limitação e chega a uma conclusão própria.", minWords: 300, maxWords: 450, source: "FONTE 1 — Artigo: numa empresa piloto, 82% dos participantes valorizaram tempo protegido para aprender.\nFONTE 2 — Áudio: um funcionário diz que demonstrações seguidas de prática ajudaram mais do que aulas longas.\nFONTE 3 — Gráfico: antes do programa, 42% concluíam uma tarefa sem ajuda; depois, 61%. A amostra tem apenas 36 pessoas." },
    ],
    mediation: {
      title: "Mediação e interpretação",
      prompt: "Resume em inglês o texto português. Depois acrescenta uma secção «EM PORTUGUÊS» explicando em português a intenção da frase inglesa final, como se fosses intérprete entre duas pessoas.",
      source: "Uma leitora diz: «Não acho que a personagem deixe de amar o marido; o que ela descobre é que nunca tinha imaginado uma vida guiada pela própria vontade.» Uma segunda pessoa responde: “I see your point, but I read the ending differently. Her freedom lasts only as long as she believes her old life is over.”",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Debate formal", goal: "Participa num debate formal sobre literatura, ética ou sociedade. Apresenta uma interpretação, reconhece outra leitura e responde com provas.", opening: "Some readers admire Louise Mallard, while others judge her harshly. What is your interpretation, and which details support it?" },
  },
  {
    classNumber: 24,
    title: "Domínio e autonomia",
    reading: {
      title: "Leitura para investigação autónoma",
      instructions: "Lê como preparação para o projeto. Distingue perguntas de investigação, evidência, limitações e uma rotina que possas manter sem aplicação.",
      text: `Independent learning is sometimes confused with learning alone. The difference is important. An independent learner chooses resources, evaluates their reliability, and adjusts a strategy; that does not require rejecting teachers, colleagues, or other sources of feedback.\n\nA useful research question is narrow enough to investigate and open enough to produce more than a yes-or-no answer. “Is technology good?” is too broad. “How does a weekly conversation club affect adult learners' confidence?” gives the project a clearer direction. The question determines which sources are relevant and which are merely interesting.\n\nSources should not be collected only because they agree with the expected conclusion. A report becomes stronger when it compares methods, dates, and points of view. Statistics need a denominator and a context; personal testimony needs to be presented as experience rather than universal proof. A limitation does not weaken a project by itself. Hiding one does.\n\nAfter the report, a presentation requires a different treatment of the same material. Reading eight hundred words aloud is not automatically a good ten-minute presentation. The speaker needs a route through the ideas, selective evidence, and time for the audience to respond. Rehearsal should include difficult questions, not only the parts already polished.\n\nFinally, autonomy depends on a sustainable routine. Extensive reading builds comfort with whole texts; shadowing gives attention to rhythm and pronunciation; a journal makes regular writing visible; films and series provide repeated encounters with natural speech. None of these practices needs to consume an entire day. Their value comes from returning, noticing something new, and keeping a record that future choices can build on.`,
      questions: [
        { prompt: "What makes a research question useful?", answer: "É suficientemente específica para investigar, mas aberta o bastante para exigir análise e evidência." },
        { prompt: "Why should limitations be reported?", answer: "Porque mostram o alcance real das provas; escondê-las torna o projeto menos fiável." },
        { prompt: "How should a presentation differ from the written report?", answer: "Seleciona provas, organiza um percurso oral claro e inclui tempo e preparação para perguntas." },
      ],
    },
    listening: {
      title: "Autobiografia humana: The Story of My Life",
      duration: "10 min 19 s · capítulo 1",
      instructions: "Ouve a gravação real sem adaptação. Toma notas sobre a voz narrativa, memórias e a relação entre experiência pessoal e aprendizagem.",
      recording: {
        url: archive("story_keller_librivox", "story_my_life_01_keller_64kb.mp3"),
        title: "The Story of My Life — Chapter 01",
        creator: "Helen Keller · leitura humana LibriVox",
        sourceUrl: source("story_keller_librivox"),
      },
      questions: [
        { prompt: "How does the narrator establish the setting and perspective of the account?", answer: "Resposta de compreensão: identifica o lugar, o ponto de vista autobiográfico e os primeiros pormenores de memória." },
        { prompt: "What could this account contribute to a project about independent learning?", answer: "Pode servir como fonte pessoal sobre experiência, memória e aprendizagem, sem ser tratada como prova universal." },
      ],
    },
    writing: [{ id: "journal", title: "Diário de aprendizagem", prompt: "Escreve uma entrada de diário em inglês sobre o que leste, ouviste ou viste esta semana. Inclui uma expressão nova, uma dificuldade e o próximo passo da tua rotina autónoma.", minWords: 180, maxWords: 300 }],
    mediation: {
      title: "Interpretação autónoma",
      prompt: "Interpreta para inglês a mensagem principal. Mantém a pergunta difícil e a resposta sem suavizar o desacordo.",
      source: "— O teu relatório tem muitas fontes, mas ainda não explica por que escolheste apenas estudos que apoiam a tua conclusão. Que evidência poderia mostrar que estás errado?\n— É uma pergunta justa. Não procurei resultados contrários com o mesmo cuidado. Vou acrescentar um estudo que encontrou efeitos diferentes e explicar o que isso muda na minha conclusão.",
      sourceLanguage: "pt",
      targetLanguage: "en",
    },
    conversation: { title: "Conversa livre de domínio", goal: "Conversa livremente durante quinze minutos como prática, não como exame. Desenvolve ideias, pede esclarecimentos, reformula e considera outras perspetivas.", opening: "Choose a topic you care about. What would you like to discuss, and why is it important to you?" },
  },
];
