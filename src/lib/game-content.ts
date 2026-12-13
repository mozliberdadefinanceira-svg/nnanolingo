export type ReadingItem = {
  id: string;
  level: number;
  title: string;
  text: string;
  meaning: string;
  accepted: string[];
  minutes: number;
};

const longStory = `Maya opened her small bakery before sunrise every day. At first, she knew only how to make bread, but she wanted her shop to become a place where neighbors could learn, share stories, and feel at home. She wrote one English sentence on the board each morning and asked every customer to read it aloud.

The first sentence was simple: Today we rise together. Some customers laughed because they were shy, while others tried immediately. Maya never laughed at a mistake. She repeated the difficult words slowly, explained the sounds, and celebrated every brave attempt. Soon, people began arriving early not only for bread but also for the daily sentence.

One rainy morning, a boy named Tomas entered the shop with a wet notebook. He wanted to join an international cooking competition, but the instructions were in English. He understood some words and guessed the rest. Maya showed him how to read for meaning instead of translating every single word. They looked for the main idea, the sequence of actions, and the details that changed the result.

As weeks passed, Tomas became more confident. He learned to separate what a text stated clearly from what it merely suggested. When a recipe said the dough should rest until it doubled in size, he understood that time alone was not the most important clue. He had to observe the dough. This small discovery helped him interpret other instructions more carefully too.

The bakery changed with them. Customers brought old books, and Maya placed them on a shelf near the window. Anyone could borrow a book after promising to write down one new idea. Children traded adventure stories, workers read short biographies, and grandparents shared memories about the same streets described in the books. The daily sentence became a daily conversation.

Then the competition sent Tomas an unexpected task. He had to explain why food mattered to a community, not simply present a recipe. He thought about the bakery, the rainy morning, and the people who had helped him practice. He wrote that a recipe could feed a family, but a welcoming place could give people courage to learn from one another.

On the day of the final presentation, Tomas felt nervous. His first sentences were fast and unclear. He paused, looked at the audience, and remembered Maya's calm voice. He began again, more slowly. This time he did not try to sound perfect. He tried to make every idea clear, and he connected each example to the main message.

The judges did not choose him because he knew the most difficult words. They chose him because he understood people. His bread was excellent, but his explanation showed careful reading, patient observation, and genuine respect for his community. Back home, the neighbors celebrated until late in the evening.

Months later, Maya put a new sentence on the board: Knowledge grows when we share it. Tomas read it aloud to a group of new learners. Among them was a girl who could barely say good morning in English. He smiled and asked her to try just one word. She did, and everyone welcomed her effort.

By the end of the year, the bakery had become a small school without walls. There were no marks for being better than another person. Progress meant understanding something that had been difficult before. Maya kept opening before sunrise, but she no longer worked alone. Former learners helped newcomers, and every person who arrived with a question left with both an answer and another idea to explore.`;

export const READING_ITEMS: ReadingItem[] = [
  { id: "r1", level: 1, title: "Primeiras palavras", text: "Hello. Water. Book. Smile.", meaning: "Olá. Água. Livro. Sorriso.", accepted: ["ola agua livro sorriso", "oi agua livro sorriso"], minutes: 0.2 },
  { id: "r2", level: 2, title: "Palavras e pequenas expressões", text: "Good morning. Thank you. See you tomorrow.", meaning: "Bom dia. Obrigado. Até amanhã.", accepted: ["bom dia obrigado ate amanha", "bom dia obrigada ate amanha"], minutes: 0.3 },
  { id: "r3", level: 3, title: "Frases completas", text: "My name is Ana. I am learning English because I want to travel.", meaning: "O meu nome é Ana. Estou a aprender inglês porque quero viajar.", accepted: ["meu nome e ana estou aprendendo ingles porque quero viajar", "chamo me ana estudo ingles porque quero viajar"], minutes: 0.4 },
  { id: "r4", level: 4, title: "Cerca de 20 a 30 caracteres", text: "I like my family. We eat together.", meaning: "Gosto da minha família. Comemos juntos.", accepted: ["gosto da minha familia comemos juntos", "adoro minha familia nos comemos juntos"], minutes: 0.4 },
  { id: "r5", level: 5, title: "Frases de cerca de 50 caracteres", text: "The little shop opens early, and people buy fresh bread there.", meaning: "A pequena loja abre cedo e as pessoas compram pão fresco lá.", accepted: ["pequena loja abre cedo pessoas compram pao fresco", "lojinha abre cedo pessoas compram pao fresco"], minutes: 0.5 },
  { id: "r6", level: 6, title: "Pequeno texto de cerca de 100 caracteres", text: "Luis reads one page every night. He writes new words in a notebook and uses them in a sentence the next day.", meaning: "O Luís lê uma página todas as noites. Escreve palavras novas num caderno e usa-as numa frase no dia seguinte.", accepted: ["luis le uma pagina toda noite escreve palavras novas caderno usa frase dia seguinte"], minutes: 0.7 },
  { id: "r7", level: 7, title: "Uma história de cerca de um minuto", text: "Sara found a small key beside the garden gate. She asked her neighbors if they had lost it, but nobody recognized it. Instead of keeping the secret, she placed a note near the gate with her phone number. That afternoon, an old man called. The key opened a box of letters from his wife. Sara returned it and listened to his stories. A lost object became the beginning of a new friendship.", meaning: "A Sara encontrou uma chave pequena ao lado do portão do jardim. Perguntou aos vizinhos, mas ninguém a reconheceu. Deixou um bilhete com o seu número. Um senhor idoso ligou: a chave abria uma caixa de cartas da esposa. Sara devolveu-a e nasceu uma amizade.", accepted: ["sara encontrou chave jardim vizinhos bilhete telefone senhor caixa cartas esposa devolveu amizade"], minutes: 1 },
  { id: "r8", level: 8, title: "História longa: ler e explicar", text: "Every Saturday, a bus driver named Elias carried a box of books to villages outside the city. Children called him the library driver. He did not simply deliver the books; he sat under a tree and listened to each child read. When a reader stopped at a difficult word, Elias asked about the story first. This helped the child keep thinking about meaning while learning new sounds. One day, the bus broke down far from town. The children carried the books to the next village and held the reading circle there. Elias realized that the library no longer depended on his bus. It lived in the habit they had built together.", meaning: "O Elias levava livros de autocarro para aldeias. Ele ouvia as crianças ler e ajudava-as a entender as histórias. Quando o autocarro avariou, as crianças continuaram sozinhas. A biblioteca já era um hábito partilhado, não apenas um transporte.", accepted: ["elias levava livros autocarro aldeias criancas ler avariou continuaram biblioteca habito"], minutes: 1.5 },
  { id: "r9", level: 9, title: "Super avançado: interpretação", text: "Many schools measure reading by speed because speed is easy to count. Yet a fast reader can miss an important contradiction, while a slower reader may notice exactly where an argument becomes weak. Fluency matters, but it is not the same as understanding. A useful assessment should therefore ask what the reader inferred, which evidence supported that inference, and whether another interpretation is possible.", meaning: "O texto defende que ler depressa não prova compreensão. Uma boa avaliação deve considerar inferências, evidências e interpretações alternativas, não apenas velocidade.", accepted: [], minutes: 2 },
  { id: "r10", level: 10, title: "Super, super avançado: história e interpretação", text: longStory, meaning: "A padaria torna-se uma comunidade de aprendizagem. A história mostra que compreender e partilhar conhecimento vale mais do que perfeição ou velocidade; Maya e Tomas aprendem a ler pessoas, ideias e evidências, e os antigos alunos passam a ajudar os novos.", accepted: [], minutes: 10 },
];

export const DICTATION_EN = [
  "Good morning, my name is Ana.",
  "Thank you, see you tomorrow.",
  "Where is the bus stop?",
  "I would like some water, please.",
  "We are learning English together.",
  "Could you repeat that more slowly?",
  "The little shop opens early every day.",
  "My dream is to open a bakery.",
];

export const DICTATION_PT = [
  "Bom dia, o meu nome é Ana.",
  "Obrigado, até amanhã.",
  "Onde fica a paragem do autocarro?",
  "Eu gostaria de um pouco de água, por favor.",
  "Estamos a aprender inglês juntos.",
  "Pode repetir isso mais devagar?",
  "A pequena loja abre cedo todos os dias.",
  "O meu sonho é abrir uma padaria.",
];
