import { LEVELS } from "./content";
import { LEVEL_EXAMS, type ExamLevel } from "./level-exam";
import { skillsForClass } from "./skills";

/** Correct answer first; the options are shuffled before they reach the student. */
type Question = { prompt: string; options: [string, string, string, string]; topic: string };
type Passage = { title: string; text: string; questions: Question[] };
export type WritingTask = { title: string; prompt: string; minWords: number; targetWords: number };
type LevelExamContent = {
  listening: Passage[];
  reading: Passage[];
  writing: WritingTask[];
  mediation: { title: string; prompt: string; source: string; minWords: number };
};

const q = (prompt: string, topic: string, ...options: [string, string, string, string]): Question => ({
  prompt,
  options,
  topic,
});
const track = (classNumber: number) => {
  const found = skillsForClass(classNumber);
  if (!found) throw new Error(`Faixa de habilidades em falta: ${classNumber}`);
  return found;
};
const need = <T>(value: T | undefined, what: string): T => {
  if (value === undefined) throw new Error(`Conteúdo do exame em falta: ${what}`);
  return value;
};

/** Built on demand so the skill-track texts are reused, never copied. */
function content(level: ExamLevel): LevelExamContent {
  if (level === 12) {
    const c10 = track(10), c11 = track(11), c12 = track(12);
    return {
      listening: [
        {
          title: need(c10.listening, "escuta 10").title,
          text: need(c10.listening?.script, "guião 10"),
          questions: [
            q("Why was the ten o'clock flight canceled?", "10ª Classe · Situação de vida: viagem e aeroporto", "Because of the weather.", "Because the plane had a technical problem.", "Because there were not enough passengers.", "Because the airport in Dallas was closed."),
            q("Which description correctly distinguishes the destination from the connection?", "10ª Classe · Situação de vida: viagem e aeroporto", "Chicago is the destination; Dallas is a connection.", "Dallas is the destination; Chicago is a connection.", "The traveler must return to the original airport after Dallas.", "The agent offers a direct flight to Chicago."),
            q("Has the traveler ever flown through Dallas?", "10ª Classe · Have you ever…? Never, yet e already", "No, never.", "Yes, once before.", "Yes, many times.", "Only on the way back."),
            q("What time does the flight to Dallas leave?", "10ª Classe · Situação de vida: viagem e aeroporto", "At eleven thirty.", "At ten o'clock.", "At three fifteen.", "At six forty."),
            q("What can the traveler reasonably conclude about the original noon meeting?", "10ª Classe · Situação de vida: viagem e aeroporto", "It cannot take place as planned because arrival is later that day.", "It can still take place because the connection leaves before noon.", "The airline has arranged for the sister to meet in Dallas.", "The meeting was canceled before the flight problem."),
            q("What does the agent say about the suitcase?", "10ª Classe · Obrigação", "The traveler doesn't have to collect it in Dallas.", "The traveler must collect it in Dallas.", "It has been lost.", "It will arrive the next day."),
            q("Why should the traveler go to the new gate as soon as the plane arrives in Dallas?", "10ª Classe · Conselhos", "Because there won't be much time.", "Because the gate closes at noon.", "Because the seats are not reserved.", "Because the passport must be checked again."),
            q("What may happen to Gate twelve?", "10ª Classe · Resolver problemas", "It may be changed to Gate fourteen.", "It may be closed all day.", "It may be moved to another terminal.", "It may open an hour late."),
            q("Who was the traveler going to meet at noon?", "8ª Classe · Ações em andamento no passado", "A sister.", "A colleague.", "The agent.", "A friend from Dallas."),
            q("Where can the traveler make a phone call?", "10ª Classe · Pedidos educados", "In a quieter seating area behind the coffee shop.", "At the agent's desk.", "Outside the airport.", "Next to Gate fourteen."),
          ],
        },
      ],
      reading: [
        {
          title: c11.reading.title,
          text: c11.reading.text,
          questions: [
            q("What did Amina use to do after school in her hometown?", "11ª Classe · Used to e would: hábitos do passado", "She used to walk on the beach for hours.", "She used to sell fruit at the market.", "She used to take pictures of the sea.", "She used to teach younger children."),
            q("Why did a teacher give Amina an old camera?", "11ª Classe · Past perfect", "He had noticed that she looked carefully at people and places.", "She had asked him for one.", "She had won a school competition.", "Her parents had paid for it."),
            q("Which sentence preserves the time relationship in Amina's career?", "11ª Classe · For, since, just e recently", "She has worked as a photographer for eight years and continues to do so.", "She worked as a photographer for eight years but has now stopped.", "She had been a professional for eight years before she received the camera.", "She will have worked for eight years by January."),
            q("What does the ongoing weekend class suggest about Amina's response to her earlier opportunity?", "11ª Classe · Present perfect continuous", "She is now passing on skills through an activity that has continued since January.", "She has abandoned photography in order to study at weekends.", "She requires every student to buy a camera before receiving help.", "She completed a single paid lesson in January and stopped."),
            q("What had changed when she returned to her hometown?", "11ª Classe · Contar histórias com vários tempos", "The market had moved and many houses had been repaired.", "The beach had been closed.", "Her parents had opened a new shop.", "All her friends were still living there."),
          ],
        },
        {
          title: c12.reading.title,
          text: c12.reading.text,
          questions: [
            q("What did the first reviewer find less positive about the lamp?", "12ª Classe · Too, enough, so e such", "The first charging took longer than expected.", "It was too heavy to carry.", "The battery lasted only one day.", "The instructions were not clear."),
            q("Why was the second lamp returned to the store?", "12ª Classe · Voz passiva no presente e no passado", "The switch stopped working after two weeks.", "The color was wrong.", "It arrived damaged.", "The battery never charged."),
            q("What should a customer who has no receipt tell the store?", "12ª Classe · Perguntas indiretas", "The date and the payment method.", "The name of the salesperson.", "The color and the price.", "The number of the gift card."),
            q("A customer has used an undamaged lamp but now dislikes its color. Which interpretation of the policy is justified?", "12ª Classe · Mais condições", "The color-exchange condition is not met because the item has been used.", "The missing damage automatically guarantees a refund.", "Every customer may exchange a used item for any reason.", "The delivery charge must be refunded instead of the lamp."),
            q("What is never refunded?", "12ª Classe · Escolher: both… and, either… or", "Gift cards and delivery charges.", "Damaged items.", "Items bought online.", "Unused items with a receipt."),
          ],
        },
      ],
      writing: [
        { title: need(c12.writing[0], "escrita 12").title, prompt: need(c12.writing[0], "escrita 12").prompt, minWords: 120, targetWords: 150 },
      ],
      mediation: { title: need(c12.mediation, "mediação 12").title, prompt: need(c12.mediation, "mediação 12").prompt, source: need(c12.mediation, "mediação 12").source, minWords: 40 },
    };
  }
  const c13 = track(13), c14 = track(14), c15 = track(15), c16 = track(16);
  const essay = need(c15.writing[0], "escrita 15"), letter = need(c16.writing[0], "escrita 16");
  return {
    listening: [
      {
        title: need(c13.listening, "escuta 13").title,
        text: need(c13.listening?.script, "guião 13"),
        questions: [
          q("Which claim would go beyond the evidence in the discussion?", "13ª Classe · Voz passiva noutros tempos", "Repair is always the best environmental and financial choice for every machine.", "Testing before replacing parts can prevent unnecessary work.", "A new machine may sometimes consume less electricity than an old one.", "The workshop intends to offer training to residents."),
          q("What happens if a repair cannot be completed?", "13ª Classe · Have e get something done", "The customer is not charged for the work.", "The customer pays half of the price.", "The object is returned without being examined.", "The object is sold to another customer."),
          q("According to the student, what is the most important lesson?", "13ª Classe · Conversa final: explicar como algo funciona", "Not to guess: test the device and identify the cause first.", "To work as fast as possible.", "To replace every old part.", "To buy the most expensive tools."),
          q("Why does the store manager think repair is not always the best choice?", "13ª Classe · Orações relativas que acrescentam", "Some old machines use so much electricity that a new model may be better.", "Repairs are always more expensive than new products.", "Customers prefer new products.", "Repaired products are dangerous."),
          q("What will be offered next month?", "13ª Classe · Voz passiva noutros tempos", "A free course for twenty local residents.", "A discount on new phones.", "A second workshop in another town.", "Free recycling for all customers."),
        ],
      },
      {
        title: need(c15.listening, "escuta 15").title,
        text: need(c15.listening?.script, "guião 15"),
        questions: [
          q("Why does Helen support a complete ban on phones?", "15ª Classe · Organizar uma opinião", "The constant possibility of checking a phone reduces attention.", "Phones are too expensive for most families.", "Teachers do not know how to use technology.", "Students never use phones for research."),
          q("What is Mark's main objection to a complete ban?", "15ª Classe · Debater e discordar com educação", "It may hide the problem instead of teaching students to manage it.", "It would be impossible to enforce.", "Parents would refuse to accept it.", "It would make lessons longer."),
          q("Why could a ban affect poorer students more strongly?", "15ª Classe · Conectores avançados: causa e efeito", "The phone may be the only reliable computer the family owns.", "They live farther from the school.", "They have more messages to answer.", "Their schools have no office telephone."),
          q("How does the six-week experiment complicate the argument against restrictions?", "15ª Classe · Conectores avançados: contraste", "Some students felt relieved, so restrictions may offer benefits even if a complete ban has drawbacks.", "It proves that poorer families no longer need access to computers.", "It establishes that every school should permanently prohibit all technology.", "It shows that teaching digital habits and limiting notifications are incompatible."),
          q("On which point do both guests agree?", "15ª Classe · Negociar", "Digital habits must be taught and lessons need periods without notifications.", "Phones should be banned in every social space.", "Schools should not have any rules about phones.", "A trial would be a waste of time."),
        ],
      },
    ],
    reading: [
      {
        title: c16.reading.title,
        text: c16.reading.text,
        questions: [
          q("Which qualification is desirable but not required?", "16ª Classe · Procurar emprego nos EUA: candidatura", "Experience with subscription services.", "Two years of relevant experience.", "Clear written communication.", "Patience with customers."),
          q("What must applicants submit?", "16ª Classe · Procurar emprego nos EUA: candidatura", "A résumé and a brief cover letter.", "A photograph and a résumé.", "Two letters of recommendation.", "A health insurance form."),
          q("Which interpretation avoids confusing a lower growth rate with falling sales?", "16ª Classe · Números e dados: percentagens, frações e decimais", "Sales still grew, but the rate of growth slowed to 1.8 percent.", "Sales fell by 1.8 percent because growth slowed.", "Every surveyed business lost exactly one third of its sales.", "The slower growth rate proves that sales will fall next year."),
          q("What had reduced profits for about one third of the companies?", "16ª Classe · Números e dados: gráficos", "Higher transport costs.", "Lower restaurant sales.", "Difficulty finding staff.", "Lower consumer confidence."),
          q("Which additional evidence would best address the economists' concern?", "16ª Classe · Futuro avançado", "Comparable results from later quarters to test whether the pattern persists.", "A statement that one company expects to hire a new manager.", "A repetition of the same first-quarter figures using larger font.", "An assumption that higher transport costs affect all firms identically."),
        ],
      },
      {
        title: c14.reading.title,
        text: c14.reading.text,
        questions: [
          q("Why did Mara not want to leave home at that moment?", "14ª Classe · Desejos e preferências", "Her younger brother was recovering from an operation.", "She did not like the course.", "She could not afford the university.", "Her friend Leo asked her to stay."),
          q("What did her brother tell her?", "14ª Classe · Discurso indireto: o tempo recua", "That he did not want to be the reason she stayed.", "That he wanted her to stay until August.", "That he would study at the same university.", "That she should ask Leo for advice."),
          q("What did her aunt warn her not to do?", "14ª Classe · Discurso indireto: perguntas e ordens", "Choose only out of guilt.", "Call the admissions office.", "Leave before January.", "Study online."),
          q("What did the assistant say about starting in January?", "14ª Classe · Verbos para contar o que alguém disse", "Mara would need to send a formal request by Friday.", "It was impossible.", "All classes could be taken remotely.", "She would lose her place immediately."),
          q("Which reported conclusion preserves the conditional nature of Mara's decision?", "14ª Classe · Segunda condicional", "She said she would go in August if the university refused the request.", "She said the university had already refused her request and canceled her place.", "She promised she would stay at home regardless of the university's answer.", "She said she had gone in January before sending the request."),
        ],
      },
    ],
    writing: [
      { title: letter.title, prompt: `${letter.prompt}\n\nAnúncio: ${c16.reading.text.split("\n\nLOCAL BUSINESSES")[0] ?? ""}`, minWords: 150, targetWords: 180 },
      { title: essay.title, prompt: essay.prompt, minWords: 170, targetWords: 200 },
    ],
    mediation: { title: need(c16.mediation, "mediação 16").title, prompt: need(c16.mediation, "mediação 16").prompt, source: need(c16.mediation, "mediação 16").source, minWords: 50 },
  };
}

/** Stable shuffle, so the right answer has no fixed position and reloading shows the same order. */
function shuffled(question: Question) {
  let seed = 0;
  for (const ch of question.prompt) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return question.options
    .map((option, i) => ({ option, order: ((seed >>> (i * 5)) ^ (seed * (i + 3))) >>> 0 }))
    .sort((a, b) => a.order - b.order || a.option.localeCompare(b.option))
    .map((entry) => entry.option);
}

/** What the student receives: questions and options, never which option is right. */
export function publicExam(level: ExamLevel) {
  const exam = content(level);
  const strip = (passages: Passage[]) =>
    passages.map((p) => ({
      title: p.title,
      text: p.text,
      questions: p.questions.map((item) => ({ prompt: item.prompt, options: shuffled(item) })),
    }));
  return { listening: strip(exam.listening), reading: strip(exam.reading), writing: exam.writing, mediation: exam.mediation };
}
export type PublicExam = ReturnType<typeof publicExam>;

export function answerKey(level: ExamLevel, part: "listening" | "reading") {
  return content(level)[part].flatMap((p) => p.questions.map((item) => ({ answer: item.options[0], topic: item.topic })));
}
export const freeTasks = (level: ExamLevel) => {
  const exam = content(level);
  return { writing: exam.writing, mediation: exam.mediation };
};

/** Themes of the level's classes, the only review topics the AI corrector may name. */
export const levelThemes = (level: ExamLevel) =>
  LEVELS.filter((l) => (LEVEL_EXAMS[level].classes as readonly number[]).includes(l.n)).flatMap((l) =>
    l.topics.map((t) => `${l.n}ª Classe · ${t.title}`),
  );
/** Topic ids of the class that ends the level: the student finishes them before the exam. */
export const finalClassTopics = (level: ExamLevel) => LEVELS.find((l) => l.n === level)?.topics.map((t) => t.id) ?? [];
