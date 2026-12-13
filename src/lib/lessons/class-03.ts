import { i, type ItemSpec, type ClassSpec } from "./spec";

const letter = (en: string, pt: string, sound: string, extra: string[], icons: string[] = ["🔤"]): ItemSpec =>
  i(en, pt, `Em inglês americano, a letra ${en} diz-se ${sound}.`, icons, { alt: [en.toLowerCase(), pt], altEn: [en.toLowerCase(), ...extra], say: [`A letra ${en} soa ${sound}. Repara que não é como em português.`, sound] });
const num = (en: string, digit: string, pt: string, use: string, say?: [string, string]): ItemSpec =>
  i(en, pt, use, ["🔢"], { alt: [digit], altEn: [digit], ...(say ? { say } : {}) });

/** 3ª classe — Perguntar e responder (curriculum v6). */
export const CLASS_3: ClassSpec = {
  n: 3,
  stage: "A1 · Perguntar e responder",
  title: "Perguntar e responder",
  goal: "Soletrar, contar até vinte, fazer perguntas, responder, negar e manter uma primeira conversa.",
  lessons: [
    {
      id: "3.1", title: "Alfabeto (1): A, H, J, K", emoji: "🔤",
      intro: "Vais aprender o alfabeto em inglês, em grupos de letras com o mesmo som. Começamos pelas que soam com êi.",
      items: [
        letter("A", "A", "êi", ["ay", "hey"]),
        letter("H", "Agá", "êitch", ["aitch", "age"]),
        letter("J", "Jota", "djêi", ["jay"]),
        letter("K", "Capa", "kêi", ["kay", "okay"]),
        i("How do you spell your name?", "Como se soletra o teu nome?", "Usas esta pergunta para pedir a alguém que diga o nome letra a letra.", ["🪪", "🔤"], { br: "Como se soletra o seu nome?", alt: ["como soletras o teu nome", "como se escreve o teu nome", "como se escreve o seu nome"], ex: ["How do you spell your name? A, N, A.", "Como se soletra o teu nome? A, N, A."], say: ["Spell tem o l bem marcado no fim: SPÉL.", "háu-du-iu-SPÉL-iâr-NÊIM"] }),
      ],
      passage: [["Letter", "Letra"]],
      combos: [
        ["How do you spell your name? A, N, A", "Como se soletra o teu nome? A, N, A", "en-pt", ["Como se soletra o teu nome? A, N, A", "Como se soletra o seu nome? A, N, A"]],
        ["My name is Ana. A, N, A", "O meu nome é Ana. A, N, A", "pt-en"],
      ],
      talk: [["How do you spell your name?", "Como se soletra o teu nome?"], ["J, A, N, E. Jane.", "J, A, N, E. Jane."]],
    },
    {
      id: "3.2", title: "Alfabeto (2): B, C, D, E, G, P", emoji: "🔤",
      intro: "Estas letras terminam com o som í, como em bí, sí, dí. Atenção ao E e ao G, que confundem muito.",
      items: [
        letter("B", "Bê", "bí", ["bee", "be"]),
        letter("C", "Cê", "sí", ["see", "sea"]),
        letter("D", "Dê", "dí", ["dee"]),
        letter("E", "É", "í", ["ee", "e"]),
        letter("G", "Gê", "djí", ["gee", "jee"]),
        letter("P", "Pê", "pí", ["pee"]),
      ],
      combos: [
        ["B, E, D. Bed", "B, E, D. Cama", "en-pt", ["B, E, D. Cama", "BED cama"]],
        ["C, A, R. Car", "C, A, R. Carro", "pt-en", undefined, ["C, A, R. Car", "C A R car"]],
      ],
      talk: [["Can you spell bed?", "Podes soletrar bed?"], ["B, E, D.", "B, E, D."]],
    },
    {
      id: "3.3", title: "Alfabeto (3): T, V, Z, I, Y", emoji: "🔤",
      intro: "Mais letras com som í, e duas com som ái. No inglês americano, o Z diz-se zí, e não zéd.",
      items: [
        letter("T", "Tê", "tí", ["tea", "tee"]),
        letter("V", "Vê", "ví", ["vee"]),
        letter("Z", "Zê", "zí", ["zee"]),
        letter("I", "I", "ái", ["eye", "i"]),
        letter("Y", "Ípsilon", "uái", ["why"]),
        i("Can you spell that?", "Podes soletrar isso?", "Pedes a alguém que soletre uma palavra que não entendeste.", ["❓", "🔤"], { br: "Pode soletrar isso?", alt: ["pode soletrar isso", "podes soletrar", "pode soletrar"], ex: ["Can you spell that, please?", "Podes soletrar isso, por favor?"] }),
      ],
      combos: [
        ["Can you spell that, please?", "Podes soletrar isso, por favor?", "en-pt", ["Podes soletrar isso, por favor?", "Pode soletrar isso, por favor?"]],
        ["Z, I, T, A. Zita", "Z, I, T, A. Zita", "pt-en"],
      ],
      talk: [["My name is Zita.", "O meu nome é Zita."], ["Can you spell that?", "Podes soletrar isso?"], ["Z, I, T, A.", "Z, I, T, A."]],
    },
    {
      id: "3.4", title: "Alfabeto (4): F, L, M, N, S, X", emoji: "🔤",
      intro: "Estas letras começam com um é aberto: éf, él, ém, én, éss, éks.",
      items: [
        letter("F", "Efe", "éf", ["eff"]),
        letter("L", "Ele", "él", ["el", "elle"]),
        letter("M", "Eme", "ém", ["em"]),
        letter("N", "Ene", "én", ["en", "and"]),
        letter("S", "Esse", "éss", ["es", "ess"]),
        letter("X", "Xis", "éks", ["ex"]),
      ],
      combos: [
        ["S, A, M. Sam", "S, A, M. Sam", "en-pt"],
        ["N, E, L, L, Y. Nelly", "N, E, L, L, Y. Nelly", "pt-en"],
      ],
      talk: [["How do you spell your name?", "Como se soletra o teu nome?"], ["S, A, M.", "S, A, M."]],
    },
    {
      id: "3.5", title: "Alfabeto (5): O, Q, U, W, R", emoji: "🔤",
      intro: "As últimas letras: O soa ôu, Q e U soam com iú, W é dâbâl-iú e R é ár.",
      items: [
        letter("O", "O", "ôu", ["oh", "owe"]),
        letter("Q", "Quê", "kiú", ["queue", "cue"]),
        letter("U", "U", "iú", ["you"]),
        letter("W", "Dáblio", "dâbâl-iú", ["double you", "double u"]),
        letter("R", "Erre", "ár", ["are", "our"]),
      ],
      combos: [
        ["R, U, I. Rui", "R, U, I. Rui", "en-pt"],
        ["W, O, W. Wow", "W, O, W. Wow", "pt-en"],
      ],
      talk: [["Can you spell your name?", "Podes soletrar o teu nome?"], ["R, U, I. Rui.", "R, U, I. Rui."]],
    },
    {
      id: "3.6", title: "Números de 1 a 6", emoji: "🔢",
      intro: "Vais aprender os números de um a seis. Vais usá-los para dizer a idade, contar coisas e o número de telefone.",
      items: [
        num("One", "1", "Um, uma", "One é um ou uma.", ["One soa uân, com um u rápido no início.", "UÂN"]),
        num("Two", "2", "Dois, duas", "Two é dois. Soa igual a too, também."),
        num("Three", "3", "Três", "Three é três.", ["Em three, o th sai com a língua entre os dentes: thrí. Não digas trí.", "THRÍ"]),
        num("Four", "4", "Quatro", "Four é quatro."),
        num("Five", "5", "Cinco", "Five é cinco.", ["Five termina com um v vibrado: FÁIV.", "FÁIV"]),
        num("Six", "6", "Seis", "Six é seis."),
      ],
      combos: [
        ["I have two brothers", "Eu tenho dois irmãos", "en-pt"],
        ["We have three cars", "Nós temos três carros", "pt-en"],
      ],
      talk: [["How many cars?", "Quantos carros?"], ["Three cars.", "Três carros."]],
    },
    {
      id: "3.7", title: "Números de 7 a 12", emoji: "🔢",
      intro: "Continuamos a contar: de sete a doze.",
      items: [
        num("Seven", "7", "Sete", "Seven é sete."),
        num("Eight", "8", "Oito", "Eight é oito. O gh não se pronuncia: êit.", ["Eight soa êit: o gh é mudo.", "ÊIT"]),
        num("Nine", "9", "Nove", "Nine é nove."),
        num("Ten", "10", "Dez", "Ten é dez."),
        num("Eleven", "11", "Onze", "Eleven é onze.", ["Eleven tem a força no meio: i-LÉ-vân.", "i-LÉ-vân"]),
        num("Twelve", "12", "Doze", "Twelve é doze.", ["Twelve: tuélv, com o l e o v juntos no fim.", "TUÉLV"]),
      ],
      combos: [
        ["Seven, eight, nine, ten", "Sete, oito, nove, dez", "en-pt"],
        ["I have twelve books", "Eu tenho doze livros", "pt-en"],
      ],
      talk: [["How many books?", "Quantos livros?"], ["Twelve books.", "Doze livros."]],
    },
    {
      id: "3.8", title: "Números de 13 a 16: a regra do -teen", emoji: "🔢",
      intro: "De treze a dezanove, os números terminam em teen. A força fica no teen: thir-TEEN.",
      items: [
        num("Thirteen", "13", "Treze", "Thirteen é treze. Atenção: thirty, trinta, tem a força no início.", ["Diz thir-TÍIN, com a força no fim. Thirty é THIR-ty.", "thâr-TÍIN"]),
        num("Fourteen", "14", "Catorze", "Fourteen é catorze: four mais teen.", ["for-TÍIN, com a força no teen.", "for-TÍIN"]),
        num("Fifteen", "15", "Quinze", "Fifteen é quinze. Five muda para fif.", ["fif-TÍIN.", "fif-TÍIN"]),
        num("Sixteen", "16", "Dezasseis", "Sixteen é dezasseis: six mais teen.", ["siks-TÍIN.", "siks-TÍIN"]),
      ],
      combos: [
        ["She is fifteen", "Ela tem quinze anos", "en-pt", ["Ela tem quinze anos", "Ela tem quinze"]],
        ["I have thirteen books", "Eu tenho treze livros", "pt-en"],
      ],
      talk: [["Thirteen or thirty?", "Treze ou trinta?"], ["Thirteen.", "Treze."]],
    },
    {
      id: "3.9", title: "Números de 17 a 20", emoji: "🔢",
      intro: "Terminamos os números até vinte.",
      items: [
        num("Seventeen", "17", "Dezassete", "Seventeen é dezassete."),
        num("Eighteen", "18", "Dezoito", "Eighteen é dezoito. Só tem um t no meio.", ["êi-TÍIN.", "êi-TÍIN"]),
        num("Nineteen", "19", "Dezanove", "Nineteen é dezanove."),
        num("Twenty", "20", "Vinte", "Twenty é vinte. No inglês americano o t do meio quase desaparece: tuéni.", ["Twenty soa muitas vezes TUÉ-ni.", "TUÉN-ti"]),
      ],
      combos: [
        ["Eighteen, nineteen, twenty", "Dezoito, dezanove, vinte", "en-pt", ["Dezoito, dezanove, vinte", "Dezoito, dezenove, vinte"]],
        ["We have twenty boxes", "Nós temos vinte caixas", "pt-en"],
      ],
      talk: [["How many boxes?", "Quantas caixas?"], ["Twenty boxes.", "Vinte caixas."]],
    },
    {
      id: "3.10", title: "Perguntas com ser e estar", emoji: "❓",
      intro: "Para perguntar com o verbo to be, trocamos a ordem: is vai para o início. It is passa a is it.",
      items: [
        i("Is this a car?", "Isto é um carro?", "Is passa para o início da frase para perguntar.", ["❓", "🚗"], { alt: ["isso e um carro", "este e um carro"], ex: ["Is this a car? Yes.", "Isto é um carro? Sim."] }),
        i("Are these cars?", "Estes são carros?", "Com these e those, a pergunta começa com are.", ["❓", "🚗", "🚗"], { alt: ["estes sao carros", "esses sao carros"], ex: ["Are these cars? Yes.", "Estes são carros? Sim."] }),
        i("Is she your sister?", "Ela é a tua irmã?", "Is she…? pergunta sobre uma mulher.", ["❓", "👧"], { br: "Ela é sua irmã?", alt: ["ela e tua irma", "ela e sua irma"], ex: ["Is she your sister? No.", "Ela é a tua irmã? Não."] }),
        i("How old are you?", "Quantos anos tens?", "How old are you é uma frase pronta para perguntar a idade.", ["🎂", "❓"], { br: "Quantos anos você tem?", alt: ["quantos anos tens", "quantos anos voce tem", "que idade tens"], ex: ["How old are you?", "Quantos anos tens?"] }),
        i("I am twenty years old", "Tenho vinte anos", "Em inglês a idade usa o verbo ser: I am 20. Nunca digas I have 20 years.", ["🎂", "2️⃣0️⃣"], { alt: ["eu tenho vinte anos", "tenho 20 anos"], altEn: ["I'm twenty years old", "I am twenty", "I'm twenty", "I am 20 years old", "I'm 20 years old"], ex: ["I am twenty years old.", "Tenho vinte anos."], say: ["Years soa iírz. Liga tudo: ái-âm-TUÉ-ni-iírz-ÔULD.", "ái-âm-TUÉ-ni-iírz-ÔULD"] }),
      ],
      passage: [["Years", "Anos"], ["Old", "Velho, de idade"]],
      combos: [
        ["Is this your house?", "Esta é a tua casa?", "en-pt", ["Esta é a tua casa?", "Esta é sua casa?", "Esta é a sua casa?", "Isto é a tua casa?"]],
        ["She is fifteen years old", "Ela tem quinze anos", "pt-en", undefined, ["She is fifteen years old", "She's fifteen years old", "She is fifteen"]],
      ],
      talk: [["How old are you?", "Quantos anos tens?"], ["I am twenty years old.", "Tenho vinte anos."]],
    },
    {
      id: "3.11", title: "Frases negativas", emoji: "🚫",
      intro: "Para negar com o verbo to be, juntamos not depois de am, is ou are. Também há formas curtas: isn't e aren't.",
      items: [
        i("I am not", "Eu não sou, eu não estou", "Not vem depois de am: I am not.", ["🙋", "🚫"], { alt: ["nao sou", "nao estou", "eu nao sou", "eu nao estou"], altEn: ["I'm not"], ex: ["I am not twenty.", "Eu não tenho vinte anos."] }),
        i("He is not", "Ele não é, ele não está", "He is not: ele não é ou não está.", ["👨", "🚫"], { alt: ["ele nao e", "ele nao esta"], altEn: ["He's not", "He isn't"], ex: ["He is not my brother.", "Ele não é o meu irmão."] }),
        i("They are not", "Eles não são, eles não estão", "They are not: eles não são.", ["👫", "🚫"], { alt: ["eles nao sao", "elas nao sao", "eles nao estao"], altEn: ["They're not", "They aren't"], ex: ["They are not here.", "Eles não estão aqui."] }),
        i("It isn't", "Não é", "Isn't é a forma curta de is not.", ["📦", "🚫"], { alt: ["nao e", "nao esta"], altEn: ["It is not", "It's not"], ex: ["It isn't my phone.", "Não é o meu telefone."], say: ["Isn't soa ÍZ-ânt, com o t muito leve no fim.", "ÍZ-ânt"] }),
        i("They aren't", "Eles não são", "Aren't é a forma curta de are not.", ["👫", "🚫"], { alt: ["eles nao sao", "elas nao sao", "nao sao"], altEn: ["They are not", "They're not"], ex: ["They aren't my books.", "Eles não são os meus livros."], say: ["Aren't soa ÁRNT, com o r americano.", "ÁRNT"] }),
      ],
      combos: [
        ["It isn't my car", "Não é o meu carro", "en-pt"],
        ["They are not my parents", "Eles não são os meus pais", "pt-en", undefined, ["They are not my parents", "They aren't my parents", "They're not my parents"]],
      ],
      talk: [["Is this your phone?", "Este é o teu telefone?"], ["No. It isn't my phone.", "Não. Não é o meu telefone."]],
    },
    {
      id: "3.12", title: "Respostas curtas", emoji: "💬",
      intro: "Em inglês, respondemos sim ou não repetindo o verbo: Yes, it is. No, it isn't.",
      items: [
        i("Yes, it is", "Sim, é", "Respondes que sim a uma pergunta com is it.", ["✅", "📦"], { alt: ["sim e", "sim"], ex: ["Is it your car? Yes, it is.", "É o teu carro? Sim, é."] }),
        i("No, it isn't", "Não, não é", "Respondes que não a uma pergunta com is it.", ["❌", "📦"], { alt: ["nao nao e", "nao"], altEn: ["No, it is not", "No, it's not"], ex: ["Is it heavy? No, it isn't.", "É pesado? Não, não é."] }),
        i("Yes, they are", "Sim, são", "Respondes a uma pergunta com are they.", ["✅", "👫"], { alt: ["sim sao", "sim"], ex: ["Are they your parents? Yes, they are.", "São os teus pais? Sim, são."] }),
        i("No, they aren't", "Não, não são", "Resposta negativa a are they.", ["❌", "👫"], { alt: ["nao nao sao", "nao"], altEn: ["No, they are not", "No, they're not"], ex: ["Are they cars? No, they aren't.", "São carros? Não, não são."] }),
        i("Yes, I am", "Sim, sou", "Respondes a are you com I am.", ["✅", "🙋"], { alt: ["sim sou", "sim estou", "sim"], ex: ["Are you Ana? Yes, I am.", "És a Ana? Sim, sou."] }),
        i("No, I'm not", "Não, não sou", "A resposta negativa a are you é No, I'm not.", ["❌", "🙋"], { alt: ["nao nao sou", "nao nao estou", "nao"], altEn: ["No, I am not"], ex: ["Are you Rui? No, I'm not.", "És o Rui? Não, não sou."] }),
      ],
      combos: [
        ["Are you twenty? No, I'm not", "Tens vinte anos? Não, não tenho", "en-pt", ["Tens vinte anos? Não, não tenho", "Você tem vinte anos? Não, não tenho", "Tens vinte anos? Não"]],
        ["Is it your house? Yes, it is", "É a tua casa? Sim, é", "pt-en"],
      ],
      talk: [["Are they your brothers?", "São os teus irmãos?"], ["Yes, they are.", "Sim, são."]],
    },
    {
      id: "3.13", title: "There is e there are", emoji: "📍",
      intro: "Para dizer que algo existe num lugar, usamos there is para uma coisa e there are para várias. É o nosso há.",
      items: [
        i("There is a car", "Há um carro", "There is diz que existe uma coisa: há um.", ["🚗", "📍"], { br: "Tem um carro", alt: ["existe um carro", "tem um carro", "ha um carro"], altEn: ["There's a car"], ex: ["There is a car in front of the house.", "Há um carro em frente da casa."], say: ["There is liga-se: dhér-iz. Na fala rápida: there's.", "DHÉR-iz"] }),
        i("There are two cars", "Há dois carros", "There are é para várias coisas.", ["🚗", "🚗", "📍"], { br: "Tem dois carros", alt: ["existem dois carros", "tem dois carros", "ha dois carros"], ex: ["There are two cars near the house.", "Há dois carros perto da casa."] }),
        i("There is a table", "Há uma mesa", "There is com uma coisa singular.", ["🪑", "📍"], { br: "Tem uma mesa", alt: ["tem uma mesa", "existe uma mesa"], altEn: ["There's a table"], ex: ["There is a table in the kitchen.", "Há uma mesa na cozinha."] }),
        i("There are three rooms", "Há três quartos", "There are com coisas no plural.", ["🚪", "🚪", "🚪"], { br: "Tem três quartos", alt: ["tem tres quartos", "existem tres quartos", "ha tres divisoes"], ex: ["There are three rooms in my house.", "Há três quartos na minha casa."] }),
      ],
      combos: [
        ["There is a phone on the table", "Há um telefone em cima da mesa", "en-pt", ["Há um telefone em cima da mesa", "Tem um celular em cima da mesa", "Há um telefone na mesa", "Tem um telefone na mesa"]],
        ["There are two doors", "Há duas portas", "pt-en"],
      ],
      talk: [["There is a kitchen.", "Há uma cozinha."], ["And there are two bathrooms.", "E há duas casas de banho."]],
    },
    {
      id: "3.14", title: "Is there…? There isn't…", emoji: "🔍",
      intro: "Para perguntar se algo existe, trocamos a ordem: is there, are there. Para negar: there isn't, there aren't.",
      items: [
        i("Is there a bathroom?", "Há uma casa de banho?", "Is there pergunta se existe uma coisa.", ["❓", "🚽"], { br: "Tem um banheiro?", alt: ["tem uma casa de banho", "existe uma casa de banho", "ha casa de banho"], ex: ["Excuse me, is there a bathroom?", "Com licença, há uma casa de banho?"] }),
        i("Are there two rooms?", "Há dois quartos?", "Are there pergunta sobre várias coisas.", ["❓", "🚪", "🚪"], { br: "Tem dois quartos?", alt: ["tem dois quartos", "existem dois quartos"], ex: ["Are there two rooms in the house?", "Há dois quartos na casa?"] }),
        i("There isn't a car", "Não há carro", "There isn't nega uma coisa singular.", ["🚫", "🚗"], { br: "Não tem carro", alt: ["nao ha carro", "nao tem carro", "nao ha um carro", "nao existe carro"], altEn: ["There is not a car", "There's no car"], ex: ["There isn't a car here.", "Não há carro aqui."] }),
        i("There aren't two doors", "Não há duas portas", "There aren't nega várias coisas.", ["🚫", "🚪", "🚪"], { br: "Não tem duas portas", alt: ["nao tem duas portas", "nao existem duas portas"], altEn: ["There are not two doors"], ex: ["There aren't two doors. There is one door.", "Não há duas portas. Há uma porta."] }),
      ],
      combos: [
        ["Is there a table in the kitchen?", "Há uma mesa na cozinha?", "en-pt", ["Há uma mesa na cozinha?", "Tem uma mesa na cozinha?"]],
        ["There isn't a phone here", "Não há telefone aqui", "pt-en", undefined, ["There isn't a phone here", "There is not a phone here", "There's no phone here"]],
      ],
      talk: [["Is there a bathroom?", "Há uma casa de banho?"], ["Yes, there is.", "Sim, há."]],
    },
    {
      id: "3.15", title: "Some, any e a few", emoji: "🧺",
      intro: "Some quer dizer alguns ou algumas, em frases afirmativas. Any aparece em perguntas e negativas. A few é uns poucos.",
      items: [
        i("Some", "Alguns, algumas", "Some usa-se em frases afirmativas: there are some books.", ["📚"], { alt: ["alguns", "algumas", "um pouco de"], ex: ["There are some books on the table.", "Há alguns livros em cima da mesa."], say: ["Some soa SÂM, igual a sum.", "SÂM"] }),
        i("Any", "Algum, nenhum", "Any usa-se em perguntas e negativas: are there any chairs? There aren't any chairs.", ["❓", "🪑"], { alt: ["algum", "alguma", "nenhum", "nenhuma", "alguns"], ex: ["Are there any chairs?", "Há algumas cadeiras?"], say: ["Any soa É-ni, com e aberto.", "É-ni"] }),
        i("A few", "Uns poucos, alguns", "A few é um número pequeno de coisas que se contam.", ["🍬", "🍬", "🍬"], { alt: ["uns poucos", "umas poucas", "poucos", "alguns"], ex: ["There are a few cars.", "Há uns poucos carros."] }),
        i("Are there any chairs?", "Há algumas cadeiras?", "Any numa pergunta. Chairs são cadeiras.", ["❓", "🪑", "🪑"], { br: "Tem cadeiras?", alt: ["ha cadeiras", "tem cadeiras", "tem algumas cadeiras", "existem cadeiras"], ex: ["Are there any chairs in the room?", "Há cadeiras no quarto?"] }),
        i("There aren't any chairs", "Não há nenhuma cadeira", "Any numa negativa: não há nenhuma.", ["🚫", "🪑"], { br: "Não tem nenhuma cadeira", alt: ["nao ha cadeiras", "nao tem cadeiras", "nao ha nenhuma cadeira", "nao tem nenhuma cadeira"], altEn: ["There are no chairs", "There are not any chairs"], ex: ["There aren't any chairs here.", "Não há nenhuma cadeira aqui."] }),
      ],
      passage: [["Chair", "Cadeira"]],
      combos: [
        ["There are some books here", "Há alguns livros aqui", "en-pt", ["Há alguns livros aqui", "Tem alguns livros aqui"]],
        ["Are there any boxes?", "Há algumas caixas?", "pt-en", undefined, ["Are there any boxes?", "Are there boxes?"]],
      ],
      talk: [["Are there any chairs?", "Há cadeiras?"], ["Yes, there are a few chairs in the kitchen.", "Sim, há umas poucas cadeiras na cozinha."]],
    },
    {
      id: "3.16", title: "Situação real: onde fica?", emoji: "🗺️",
      intro: "Com o que já sabes, vais perguntar onde ficam lugares e se há um lugar perto.",
      items: [
        i("Where is the bathroom?", "Onde fica a casa de banho?", "Where is pergunta onde fica uma coisa. É muito útil num restaurante ou numa loja.", ["❓", "🚽"], { br: "Onde fica o banheiro?", alt: ["onde e a casa de banho", "onde esta a casa de banho", "onde e o banheiro", "onde esta o banheiro"], ex: ["Excuse me, where is the bathroom?", "Com licença, onde fica a casa de banho?"] }),
        i("Is there a hospital near here?", "Há um hospital perto daqui?", "Is there… near here? pergunta se há um lugar perto.", ["🏥", "📍"], { br: "Tem um hospital perto daqui?", alt: ["tem um hospital perto daqui", "ha hospital perto daqui", "existe um hospital perto daqui"], ex: ["Excuse me, is there a hospital near here?", "Com licença, há um hospital perto daqui?"], say: ["Hospital tem a força no início: HÓS-pi-râl.", "HÓS-pi-râl"] }),
        i("It is near here", "Fica perto daqui", "Respondes que o lugar está perto.", ["📍", "👍"], { alt: ["e perto daqui", "esta perto daqui", "fica perto"], altEn: ["It's near here"], ex: ["The bathroom? It is near here.", "A casa de banho? Fica perto daqui."] }),
      ],
      passage: [["Hospital", "Hospital"]],
      combos: [
        ["Excuse me, where is the bathroom?", "Com licença, onde fica a casa de banho?", "en-pt", ["Com licença, onde fica a casa de banho?", "Com licença, onde fica o banheiro?", "Com licença, onde é a casa de banho?"]],
        ["Is there a hospital near here?", "Há um hospital perto daqui?", "pt-en"],
      ],
      talk: [["Excuse me, is there a hospital near here?", "Com licença, há um hospital perto daqui?"], ["Yes, there is. It is near here.", "Sim, há. Fica perto daqui."]],
    },
    {
      id: "3.17", title: "Gostos, desejos e necessidades", emoji: "❤️",
      intro: "Vais aprender quatro verbos muito usados: gostar, amar, querer e precisar.",
      items: [
        i("Like", "Gostar", "Like é gostar. Em inglês não se usa de: I like my house, gosto da minha casa.", ["👍"], { alt: ["gostar de", "gosto"], ex: ["I like my house.", "Eu gosto da minha casa."] }),
        i("Love", "Amar, adorar", "Love é amar ou adorar: é mais forte do que like.", ["❤️"], { alt: ["amar", "adorar", "amo", "adoro"], ex: ["I love my family.", "Eu amo a minha família."], say: ["Love soa LÂV, com â fechado e v no fim.", "LÂV"] }),
        i("Want", "Querer", "Want é querer.", ["🙋", "✨"], { alt: ["quero"], ex: ["I want a phone.", "Eu quero um telefone."] }),
        i("Need", "Precisar", "Need é precisar. Também sem de: I need water, preciso de água.", ["🆘"], { alt: ["precisar de", "preciso", "necessitar"], ex: ["I need water.", "Eu preciso de água."] }),
      ],
      combos: [
        ["I love my parents", "Eu amo os meus pais", "en-pt", ["Eu amo os meus pais", "Amo os meus pais", "Eu amo meus pais"]],
        ["I need a car", "Eu preciso de um carro", "pt-en"],
      ],
      talk: [["I want a big house.", "Eu quero uma casa grande."], ["I like my small house.", "Eu gosto da minha casa pequena."]],
    },
    {
      id: "3.18", title: "Do e does para perguntar", emoji: "❓",
      intro: "Para perguntar com verbos como like ou want, usamos do no início. Com he, she e it, usamos does. Aqui do não quer dizer fazer: só marca a pergunta.",
      items: [
        i("Do you like it?", "Gostas disso?", "Do no início marca a pergunta. Usa-se com I, you, we e they.", ["❓", "👍"], { br: "Você gosta disso?", alt: ["gostas disto", "voce gosta disso", "tu gostas disso", "gosta disso"], ex: ["Do you like my house?", "Gostas da minha casa?"] }),
        i("Do they want it?", "Eles querem isso?", "Do com they.", ["❓", "👫"], { alt: ["eles querem isto", "elas querem isso"], ex: ["Do they want a car?", "Eles querem um carro?"] }),
        i("Does he need it?", "Ele precisa disso?", "Com he, she e it, a pergunta começa com does.", ["❓", "👨"], { alt: ["ele precisa disto"], ex: ["Does he need water?", "Ele precisa de água?"], say: ["Does soa DÂZ. Liga ao he: dâz-hí.", "dâz-HÍ"] }),
        i("Does she love it?", "Ela adora isso?", "Does com she. Repara que o verbo fica sem s: does she love, não does she loves.", ["❓", "👩", "❤️"], { alt: ["ela ama isso", "ela adora isto"], ex: ["Does she love her family?", "Ela ama a família dela?"] }),
      ],
      combos: [
        ["Do you need a phone?", "Precisas de um telefone?", "en-pt", ["Precisas de um telefone?", "Você precisa de um telefone?", "Você precisa de um celular?", "Tu precisas de um telefone?"]],
        ["Does she like the house?", "Ela gosta da casa?", "pt-en"],
      ],
      talk: [["Do you like my house?", "Gostas da minha casa?"], ["I love it!", "Adoro!"]],
    },
    {
      id: "3.19", title: "Respostas com do e does", emoji: "💬",
      intro: "As respostas curtas repetem do ou does: Yes, I do. No, she doesn't.",
      items: [
        i("Yes, I do", "Sim", "Respondes sim a uma pergunta com do you.", ["✅", "🙋"], { alt: ["sim gosto", "sim quero", "sim preciso", "sim eu gosto"], ex: ["Do you like it? Yes, I do.", "Gostas? Sim, gosto."] }),
        i("No, I don't", "Não", "Don't é a forma curta de do not.", ["❌", "🙋"], { alt: ["nao gosto", "nao quero", "nao preciso", "nao"], altEn: ["No, I do not"], ex: ["Do you need it? No, I don't.", "Precisas disso? Não, não preciso."], say: ["Don't soa DÔUNT, com o t leve.", "DÔUNT"] }),
        i("Yes, she does", "Sim, ela gosta", "Com she, a resposta usa does.", ["✅", "👩"], { alt: ["sim ela gosta", "sim ela quer", "sim"], ex: ["Does she like it? Yes, she does.", "Ela gosta? Sim, gosta."] }),
        i("No, she doesn't", "Não, ela não gosta", "Doesn't é a forma curta de does not.", ["❌", "👩"], { alt: ["nao ela nao gosta", "nao ela nao quer", "nao"], altEn: ["No, she does not"], ex: ["Does she want it? No, she doesn't.", "Ela quer? Não, não quer."], say: ["Doesn't soa DÂ-zânt.", "DÂ-zânt"] }),
      ],
      combos: [
        ["Do you love your family? Yes, I do", "Amas a tua família? Sim", "en-pt", ["Amas a tua família? Sim", "Você ama sua família? Sim", "Amas a tua família? Sim, amo"]],
        ["Does he need a car? No, he doesn't", "Ele precisa de um carro? Não", "pt-en", undefined, ["Does he need a car? No, he doesn't", "Does he need a car? No, he does not"]],
      ],
      talk: [["Do you want water?", "Queres água?"], ["Yes, I do. Thank you.", "Sim, quero. Obrigado."]],
    },
    {
      id: "3.20", title: "Palavras de pergunta (1): what, who, where, when", emoji: "❓",
      intro: "Vais aprender quatro palavras para começar perguntas: o quê, quem, onde e quando.",
      items: [
        i("What", "O quê, qual", "What pergunta por uma coisa ou informação: what is your name?", ["❓", "📦"], { alt: ["o que", "que", "qual"], ex: ["What is this?", "O que é isto?"] }),
        i("Who", "Quem", "Who pergunta por uma pessoa.", ["❓", "🧑"], { ex: ["Who is she?", "Quem é ela?"], say: ["Who soa HÚ: o w não se pronuncia.", "HÚ"] }),
        i("Where", "Onde", "Where pergunta por um lugar.", ["❓", "📍"], { ex: ["Where is my phone?", "Onde está o meu telefone?"] }),
        i("When", "Quando", "When pergunta por um momento.", ["❓", "📅"], { ex: ["When is the class?", "Quando é a aula?"] }),
      ],
      passage: [["Class", "Aula"]],
      combos: [
        ["Who is he? He is my father", "Quem é ele? É o meu pai", "en-pt", ["Quem é ele? É o meu pai", "Quem é ele? Ele é o meu pai", "Quem é ele? É meu pai"]],
        ["Where is the kitchen?", "Onde fica a cozinha?", "pt-en", undefined, ["Where is the kitchen?", "Where's the kitchen?"]],
      ],
      talk: [["What is this?", "O que é isto?"], ["It is my phone.", "É o meu telefone."]],
    },
    {
      id: "3.21", title: "Palavras de pergunta (2): why, how, which", emoji: "❓",
      intro: "Mais três palavras de pergunta: porquê, como e qual.",
      items: [
        i("Why", "Porquê, por que", "Why pergunta a razão.", ["❓", "🤔"], { alt: ["porque", "por que", "porque e"], ex: ["Why are you here?", "Porque estás aqui?"], say: ["Why soa UÁI.", "UÁI"] }),
        i("How", "Como", "How pergunta a maneira ou o estado: how are you?", ["❓", "🙂"], { ex: ["How is your mother?", "Como está a tua mãe?"] }),
        i("Which", "Qual", "Which pergunta qual, entre poucas opções.", ["❓", "👈", "👉"], { alt: ["qual deles", "quais"], ex: ["Which car is your car?", "Qual carro é o teu?"], say: ["Which soa UÍTCH.", "UÍTCH"] }),
      ],
      combos: [
        ["How is your family?", "Como está a tua família?", "en-pt", ["Como está a tua família?", "Como está sua família?", "Como está a sua família?"]],
        ["Which house is your house?", "Qual casa é a tua casa?", "pt-en", undefined, ["Which house is your house?", "Which house is yours?"]],
      ],
      talk: [["Which phone is your phone?", "Qual telefone é o teu?"], ["This phone.", "Este telefone."]],
    },
    {
      id: "3.22", title: "How old e how many", emoji: "🔢",
      intro: "Já conheces how old. Agora juntas how com many para perguntar quantos, usando os números que aprendeste.",
      items: [
        i("How old is he?", "Quantos anos ele tem?", "How old pergunta a idade. Responde-se com o verbo ser: he is ten.", ["🎂", "👦"], { alt: ["que idade ele tem", "quantos anos tem ele"], ex: ["How old is he? He is ten.", "Quantos anos ele tem? Tem dez."] }),
        i("How many", "Quantos, quantas", "How many pergunta quantas coisas que se contam.", ["❓", "🔢"], { alt: ["quantos", "quantas"], ex: ["How many brothers do you have?", "Quantos irmãos tens?"], say: ["How many liga-se: háu-MÉ-ni.", "háu-MÉ-ni"] }),
        i("How many rooms are there?", "Quantos quartos há?", "How many com there are, para contar o que existe.", ["❓", "🚪", "🚪"], { br: "Quantos quartos tem?", alt: ["quantos quartos tem", "quantas divisoes ha", "quantos quartos existem"], ex: ["How many rooms are there? There are three.", "Quantos quartos há? Há três."] }),
      ],
      combos: [
        ["How many sisters do you have?", "Quantas irmãs tens?", "en-pt", ["Quantas irmãs tens?", "Quantas irmãs você tem?", "Quantas irmãs tu tens?"]],
        ["How old is your mother?", "Quantos anos tem a tua mãe?", "pt-en"],
      ],
      talk: [["How many brothers do you have?", "Quantos irmãos tens?"], ["I have two brothers.", "Tenho dois irmãos."]],
    },
    {
      id: "3.23", title: "Montar e entender frases", emoji: "🧱",
      intro: "Agora vais juntar peças que já conheces para montar frases tuas: nome, idade, cidade e família.",
      items: [
        i("My name is Ana and I am twenty", "O meu nome é Ana e tenho vinte anos", "Juntas o nome e a idade com and.", ["🪪", "🎂"], { br: "Meu nome é Ana e tenho vinte anos", alt: ["meu nome e ana e tenho vinte anos", "o meu nome e ana e eu tenho vinte anos"], altEn: ["My name is Ana and I'm twenty"], ex: ["My name is Ana and I am twenty years old.", "O meu nome é Ana e tenho vinte anos."] }),
        i("I live in Maputo with my family", "Moro em Maputo com a minha família", "With quer dizer com. Juntas a cidade e a família.", ["🏙️", "👨‍👩‍👧"], { alt: ["eu moro em maputo com a minha familia", "moro em maputo com minha familia", "vivo em maputo com a minha familia"], ex: ["I live in Maputo with my family.", "Moro em Maputo com a minha família."] }),
        i("I have one brother and two sisters", "Tenho um irmão e duas irmãs", "Juntas have com números e família.", ["👦", "👧", "👧"], { alt: ["eu tenho um irmao e duas irmas"], ex: ["I have one brother and two sisters.", "Tenho um irmão e duas irmãs."] }),
        i("I like my house, but I need a car", "Gosto da minha casa, mas preciso de um carro", "But quer dizer mas: liga duas ideias diferentes.", ["🏠", "👍", "🚗"], { alt: ["eu gosto da minha casa mas preciso de um carro"], ex: ["I like my house, but I need a car.", "Gosto da minha casa, mas preciso de um carro."] }),
      ],
      passage: [["With", "Com"], ["But", "Mas"]],
      combos: [
        ["She is my sister and she is fifteen", "Ela é a minha irmã e tem quinze anos", "en-pt", ["Ela é a minha irmã e tem quinze anos", "Ela é minha irmã e tem quinze anos"]],
        ["We have a small house", "Nós temos uma casa pequena", "pt-en"],
      ],
      talk: [["Tell me about you.", "Fala-me de ti."], ["My name is Ana and I am twenty. I live in Maputo with my family.", "O meu nome é Ana e tenho vinte anos. Moro em Maputo com a minha família."]],
    },
    {
      id: "3.24", title: "Conversa final: conhecer uma pessoa", emoji: "🤝",
      intro: "Chegou a conversa final da classe. Vais conhecer uma pessoa: perguntar o nome, a idade, onde mora, a família e os gostos.",
      items: [
        i("What is your name?", "Qual é o teu nome?", "Começas a conversa a perguntar o nome.", ["🪪", "❓"], { br: "Qual é o seu nome?", alt: ["como te chamas", "qual e o seu nome", "como se chama"], altEn: ["What's your name?"], ex: ["Hello! What is your name?", "Olá! Qual é o teu nome?"] }),
        i("How old are you?", "Quantos anos tens?", "Depois perguntas a idade.", ["🎂", "❓"], { br: "Quantos anos você tem?", alt: ["quantos anos voce tem", "que idade tens"], ex: ["How old are you? I am twenty.", "Quantos anos tens? Tenho vinte."] }),
        i("Where do you live?", "Onde moras?", "Perguntas onde a pessoa mora.", ["🏠", "❓"], { br: "Onde você mora?", alt: ["onde voce mora", "onde vives", "onde mora"], ex: ["Where do you live? I live in Beira.", "Onde moras? Moro na Beira."] }),
        i("Do you have brothers or sisters?", "Tens irmãos ou irmãs?", "Or quer dizer ou. Perguntas pela família.", ["👦", "👧", "❓"], { br: "Você tem irmãos ou irmãs?", alt: ["voce tem irmaos ou irmas", "tens irmaos"], ex: ["Do you have brothers or sisters? Yes, I do.", "Tens irmãos ou irmãs? Sim, tenho."] }),
        i("What do you like?", "Do que gostas?", "Perguntas pelos gostos da pessoa.", ["👍", "❓"], { br: "Do que você gosta?", alt: ["do que voce gosta", "o que gostas", "o que voce gosta"], ex: ["What do you like? I like my phone.", "Do que gostas? Gosto do meu telefone."] }),
      ],
      passage: [["Or", "Ou"]],
      combos: [
        ["Nice to meet you. Where do you live?", "Prazer em conhecê-lo. Onde moras?", "en-pt", ["Prazer em conhecê-lo. Onde moras?", "Prazer em conhecê-lo. Onde você mora?", "Prazer. Onde moras?"]],
        ["I have two sisters and one brother", "Tenho duas irmãs e um irmão", "pt-en"],
      ],
      talk: [
        ["Hello! What is your name?", "Olá! Qual é o teu nome?"],
        ["My name is Rui. And you?", "O meu nome é Rui. E tu?"],
        ["I am Ana. How old are you?", "Sou a Ana. Quantos anos tens?"],
        ["I am eighteen. Where do you live?", "Tenho dezoito. Onde moras?"],
        ["I live in Maputo. Do you like it here?", "Moro em Maputo. Gostas daqui?"],
        ["Yes, I do!", "Sim, gosto!"],
      ],
      homework: "Faz as cinco perguntas da conversa a um amigo e responde tu também, em inglês.",
    },
  ],
};
