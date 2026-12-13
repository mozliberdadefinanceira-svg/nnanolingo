import { lesson as l } from "./authoring";
import type { ClassSpec } from "./spec";

/** Curriculum v6: themes 1–6, listed subdivisions, complementary work verbs and final conversation. */
export const CLASS_16: ClassSpec = { n: 16, stage: "B2 · Trabalho, estudo e notícias", title: "Trabalho, estudo e notícias", goal: "Usar inglês formal no trabalho, nos estudos, nas entrevistas e ao interpretar notícias e dados.", lessons: [
 l("16.1", "Formal ou informal?", "👔", "Adapta o registo à situação. Em escrita formal evita contrações: escreve I am, não I'm. Os verbos formais substituem palavras que já conheces.", [
  ["Could I possibly leave early?", "Seria possível eu sair mais cedo?", "Could I possibly torna o pedido muito cuidadoso."],
  ["Would you mind waiting?", "Importa-se de esperar?", "Would you mind pede verbo com ing. No, not at all aceita o pedido."],
  ["Obtain", "Obter", "Versão formal de get.", "We need to obtain permission.", "Precisamos de obter autorização."],
  ["Request", "Solicitar", "Versão formal de ask for.", "I would like to request information.", "Gostaria de solicitar informações."],
  ["Assist", "Ajudar, prestar assistência", "Versão formal de help. Não significa assistir a um filme."],
 ], [["Could I possibly speak to you?", "Seria possível falar consigo?", "en-pt"], ["Would you mind helping me?", "Importa-se de me ajudar?", "pt-en"]]),
 l("16.2", "E-mails profissionais", "📧", "Um e-mail profissional diz por que escreves, apresenta o assunto e termina com cortesia. Na escrita formal mantém as palavras completas.", [
  ["I am writing to", "Escrevo para", "Abre o e-mail com o objetivo.", "I am writing to request a meeting.", "Escrevo para solicitar uma reunião."],
  ["Please find attached", "Segue em anexo", "Apresenta o documento anexado."],
  ["As discussed", "Conforme discutido", "Retoma algo combinado antes."],
  ["Follow up", "Dar seguimento", "Voltar a um assunto para acompanhar o andamento."],
  ["I look forward to hearing from you", "Aguardo a sua resposta", "Depois de look forward to usa nome ou verbo com ing, não infinitivo."],
  ["Best regards", "Com os melhores cumprimentos", "Despedida profissional, antes do nome."],
 ], [["Please find attached my résumé", "Segue em anexo o meu currículo", "en-pt"], ["I am writing to follow up on our meeting", "Escrevo para dar seguimento à nossa reunião", "pt-en"]]),
 l("16.3", "Reuniões e apresentações", "📊", "Estas expressões organizam uma reunião: abrir, mudar de ponto, explicar, receber perguntas e concluir.", [
  ["Agenda", "Ordem de trabalhos, pauta", "Lista dos assuntos da reunião; não é a agenda pessoal."],
  ["Let's get started", "Vamos começar", "Abre a reunião."], ["Moving on", "Passando ao próximo ponto", "Sinaliza uma mudança de assunto."],
  ["My main point is", "O meu ponto principal é", "Destaca a ideia central."], ["Any questions?", "Alguma pergunta?", "Convida o público a participar."], ["To wrap up", "Para concluir", "Anuncia o resumo final."],
 ], [["Let's get started. My main point is the cost", "Vamos começar. O meu ponto principal é o custo", "en-pt"], ["To wrap up, we need more time", "Para concluir, precisamos de mais tempo", "pt-en"]]),
 l("16.4", "Procurar emprego nos EUA: candidatura", "📄", "O résumé americano resume experiência e competências. Não inclui fotografia, idade nem estado civil. A cover letter explica por que és adequado ao cargo.", [
  ["Résumé", "Currículo", "Documento curto para candidaturas nos EUA. Resume, sem acento, também é uma grafia americana válida."],
  ["Cover letter", "Carta de apresentação", "Acompanha o currículo e explica a candidatura."], ["Skills", "Competências, habilidades", "Capacidades relevantes para o cargo."], ["References", "Referências profissionais", "Pessoas que podem confirmar o teu trabalho, com autorização delas."],
 ], [["Please find attached my résumé and cover letter", "Segue em anexo o meu currículo e a minha carta de apresentação", "en-pt"], ["My skills match the job requirements", "As minhas competências correspondem aos requisitos do cargo", "pt-en"]]),
 l("16.5", "Procurar emprego nos EUA: entrevista", "🤝", "Numa entrevista responde com exemplos concretos, não só adjetivos. Explica a tua experiência, pontos fortes, uma melhoria e expectativas salariais.", [
  ["Tell me about yourself", "Fale-me de si", "Pedido para apresentar experiência relevante, não toda a vida pessoal."], ["Strengths", "Pontos fortes", "Competências que demonstras com exemplos."],
  ["Weaknesses", "Pontos fracos", "Diz também o que fazes para melhorar."], ["Salary expectations", "Expectativas salariais", "Valor ou intervalo que esperas receber."],
 ], [["One of my strengths is teamwork", "Um dos meus pontos fortes é o trabalho em equipa", "en-pt"], ["My salary expectations are flexible", "As minhas expectativas salariais são flexíveis", "pt-en"]]),
 l("16.6", "Números e dados: percentagens, frações e decimais", "🔢", "Em inglês americano o separador decimal lê-se point. Depois dele, lê os algarismos individualmente. Percentagens usam percent; frações têm formas próprias.", [
  ["Twenty percent", "Vinte por cento", "20%: percent não vai para o plural depois do número."], ["One half", "Um meio, metade", "1/2; também a half."], ["One third", "Um terço", "1/3."], ["Two thirds", "Dois terços", "2/3: thirds no plural."], ["Two point five", "Dois vírgula cinco", "2.5; nunca two comma five."], ["Zero point two five", "Zero vírgula vinte e cinco", "0.25: lê two five, algarismo a algarismo."],
 ], [["The rate is two point five percent", "A taxa é de dois vírgula cinco por cento", "en-pt"], ["One third of the students work", "Um terço dos alunos trabalha", "pt-en"]]),
 l("16.7", "Números e dados: gráficos", "📈", "Ao descrever um gráfico identifica a tendência e usa números para apoiá-la. Aproximadamente não é um valor exato.", [
  ["Increase", "Aumentar, aumento", "Subir em valor ou quantidade."], ["Decrease", "Diminuir, diminuição", "Descer em valor ou quantidade."], ["Remain stable", "Manter-se estável", "Não mudar de forma significativa."], ["Peak", "Atingir o máximo, pico", "O ponto mais alto da série."], ["Drop", "Cair, queda", "Descida, frequentemente mais rápida."], ["Approximately", "Aproximadamente", "Um número arredondado, não exato."],
 ], [["Sales increased by approximately twenty percent", "As vendas aumentaram aproximadamente vinte por cento", "en-pt"], ["Prices remained stable before the drop", "Os preços mantiveram-se estáveis antes da queda", "pt-en"]]),
 l("16.8", "Futuro avançado", "🔮", "Will be mais ing descreve uma ação em curso num momento futuro. Will have mais particípio descreve algo concluído até uma data futura.", [
  ["I'll be working", "Estarei a trabalhar", "Future continuous: ação em curso.", "At ten, I'll be working.", "Às dez, estarei a trabalhar."],
  ["I'll have finished", "Terei terminado", "Future perfect: concluído até ao momento indicado.", "By Friday, I'll have finished.", "Até sexta-feira, terei terminado."],
  ["Be about to", "Estar prestes a", "Algo que vai acontecer já.", "The meeting is about to start.", "A reunião está prestes a começar."],
  ["Be likely to", "Ser provável que", "Probabilidade, não certeza.", "Prices are likely to increase.", "É provável que os preços aumentem."],
 ], [["Tomorrow at this time, I'll be working", "Amanhã a esta hora, estarei a trabalhar", "en-pt"], ["By Monday, I'll have finished the report", "Até segunda-feira, terei terminado o relatório", "pt-en", undefined, ["By Monday, I will have finished the report"]]]),
 l("16.9", "Complementar: phrasal verbs de trabalho", "💼", "Reconhece estes verbos no contexto profissional. Follow up já foi usado no e-mail; aqui recorda o sentido.", [
  ["Set up a meeting", "Marcar uma reunião", "Organizar a reunião."], ["Follow up", "Dar seguimento", "Acompanhar o assunto depois do primeiro contacto."], ["Call off", "Cancelar", "Decidir que algo não vai acontecer."], ["Fill out", "Preencher", "Completar um formulário, em inglês americano."], ["Hand in", "Entregar", "Submeter um trabalho ou documento."], ["Run out of", "Ficar sem", "Esgotar algo, como tempo ou papel."],
 ], [["Please fill out the form and hand it in", "Por favor, preencha o formulário e entregue-o", "en-pt"], ["We need to set up a meeting", "Precisamos de marcar uma reunião", "pt-en"]]),
 l("16.10", "Conversa final: entrevista de emprego", "🎙️", "O NanoLingo representa o recrutador. Revê as perguntas da entrevista e constrói respostas com a tua experiência. Esta prática guiada não substitui o exame B2.", [
  ["I have experience in customer service", "Tenho experiência em atendimento ao cliente", "Apresenta experiência relevante."], ["I work well in a team", "Trabalho bem em equipa", "Dá um exemplo a seguir."], ["I am improving my presentation skills", "Estou a melhorar as minhas competências de apresentação", "Mostra como trabalhas uma dificuldade."], ["I would like to learn more about the role", "Gostaria de saber mais sobre o cargo", "Também podes fazer perguntas ao recrutador."],
 ], [["Tell me about yourself. I work well in a team", "Fale-me de si. Trabalho bem em equipa", "en-pt"], ["I have experience in customer service", "Tenho experiência em atendimento ao cliente", "pt-en"]]),
] };
