/**
 * Seed do quiz "Natal Sarados" (50 perguntas).
 *
 * Uso:
 *   SEED_AUTHOR_EMAIL="seu-email@exemplo.com" npx tsx prisma/seed-sarados.ts
 * (ou defina SEED_AUTHOR_EMAIL no .env)
 *
 * Em PERGUNTAS, a PRIMEIRA alternativa de cada pergunta é a correta.
 * Ao gravar no banco, as alternativas são embaralhadas.
 */
import { runQuizSeed, type QuizQuestion } from "./seed-helpers";

// [pergunta, alternativa correta, ...alternativas erradas]
const PERGUNTAS: QuizQuestion[] = [
  // Filmes
  ['Em "Esqueceram de Mim" (1990), qual é o nome do menino deixado em casa?', "Kevin McCallister", "Kevin Mitchell", "Kevin Harrison", "Kevin Parker"],
  ['Em "Esqueceram de Mim", para qual cidade a família viaja?', "Paris", "Londres", "Roma", "Miami"],
  ['Em "Esqueceram de Mim 2", em qual cidade Kevin vai parar sozinho?', "Nova York", "Chicago", "Los Angeles", "Miami"],
  ["Quem interpreta o Grinch no filme de 2000?", "Jim Carrey", "Robin Williams", "Eddie Murphy", "Steve Martin"],
  ["Onde vive o Grinch?", "Numa caverna no Monte Crumpit", "No Polo Norte", "Numa floresta encantada", "Num castelo de gelo"],
  ['Em "O Estranho Mundo de Jack", Jack Skellington é o rei de qual cidade?', "Cidade do Halloween", "Cidade do Natal", "Cidade da Páscoa", "Cidade dos Sonhos"],
  ['Quem interpreta Buddy em "Um Duende em Nova York" (Elf)?', "Will Ferrell", "Adam Sandler", "Jim Carrey", "Ben Stiller"],
  ['Qual é o nome do protagonista de "A Felicidade Não se Compra" (1946)?', "George Bailey", "George Banks", "Henry Potter", "Clarence Odbody"],
  ['Em qual cidade se passa a maior parte de "Simplesmente Amor" (Love Actually)?', "Londres", "Nova York", "Dublin", "Edimburgo"],
  ['Em "O Amor Não Tira Férias", as protagonistas trocam de casa entre Los Angeles e qual país?', "Inglaterra", "Escócia", "Irlanda", "País de Gales"],
  ['Quem vira Papai Noel em "Meu Papai é Noel" (1994)?', "Tim Allen", "Steve Martin", "Chevy Chase", "Robin Williams"],
  ['Em "Milagre na Rua 34", em qual loja de departamentos Kris Kringle trabalha?', "Macy's", "Bloomingdale's", "Saks", "Gimbels"],
  ['Quem interpreta Clark Griswold em "Férias Frustradas de Natal" (1989)?', "Chevy Chase", "Tim Allen", "Steve Martin", "Bill Murray"],
  ['Quem interpreta Scrooge em "Os Fantasmas de Scrooge" (2009)?', "Jim Carrey", "Michael Caine", "Bill Murray", "Tom Hanks"],
  ['Na animação "Klaus" (2019), qual é a profissão de Jesper?', "Carteiro", "Lenhador", "Professor", "Fabricante de brinquedos"],
  ['Em "Duro de Matar" (1988), em qual prédio acontece a festa de Natal invadida?', "Nakatomi Plaza", "Empire State Building", "Chrysler Building", "Trump Tower"],
  ['Em "Gremlins", qual é uma das regras para cuidar de um Mogwai?', "Nunca alimentá-lo depois da meia-noite", "Nunca deixá-lo sozinho", "Nunca dar doces a ele", "Nunca tocar música perto dele"],

  // Músicas
  ['Quem compôs "Jingle Bells"?', "James Lord Pierpont", "Irving Berlin", "Franz Gruber", "Bing Crosby"],
  ['Em qual país foi composta "Noite Feliz" (Stille Nacht), em 1818?', "Áustria", "Alemanha", "Suíça", "Polônia"],
  ['Quem canta "All I Want for Christmas Is You"?', "Mariah Carey", "Whitney Houston", "Celine Dion", "Christina Aguilera"],
  ['Qual cantor imortalizou "White Christmas"?', "Bing Crosby", "Frank Sinatra", "Elvis Presley", "Nat King Cole"],
  ['Qual banda lançou "Last Christmas" em 1984?', "Wham!", "Queen", "Duran Duran", "Culture Club"],
  ['"Então é Natal", famosa na voz de Simone, é versão de qual música?', "Happy Xmas (War Is Over)", "Last Christmas", "Feliz Navidad", "Wonderful Christmastime"],
  ['Quem compôs e gravou "Feliz Navidad"?', "José Feliciano", "Julio Iglesias", "Ricky Martin", "Luis Miguel"],
  ['Quem gravou "Rockin\' Around the Christmas Tree" (1958)?', "Brenda Lee", "Dolly Parton", "Patsy Cline", "Connie Francis"],
  ['Quem gravou "Jingle Bell Rock" (1957)?', "Bobby Helms", "Elvis Presley", "Chuck Berry", "Bill Haley"],
  ['Quem compôs o balé "O Quebra-Nozes"?', "Tchaikovsky", "Mozart", "Stravinsky", "Rimsky-Korsakov"],
  ['"Blue Christmas" ficou famosa na voz de qual cantor?', "Elvis Presley", "Johnny Cash", "Frank Sinatra", "Dean Martin"],
  ['"Bate o Sino" é a versão brasileira de qual música?', "Jingle Bells", "Silent Night", "Deck the Halls", "We Wish You a Merry Christmas"],

  // Papai Noel, tradições e "Um Conto de Natal"
  ["Qual rena do Papai Noel tem o nariz vermelho?", "Rudolph", "Corredora", "Cometa", "Relâmpago"],
  ["Contando com Rudolph, quantas renas puxam o trenó do Papai Noel?", "Nove", "Oito", "Sete", "Doze"],
  ["Em qual santo a figura do Papai Noel se inspira?", "São Nicolau", "São Francisco", "São Jorge", "São Bento"],
  ["Em qual país atual nasceu São Nicolau?", "Turquia", "Grécia", "Itália", "Holanda"],
  ["Qual empresa popularizou o Papai Noel de roupa vermelha em anúncios dos anos 1930?", "Coca-Cola", "Pepsi", "McDonald's", "Kellogg's"],
  ["Na Itália, como se chama a velhinha que traz presentes na Epifania?", "Befana", "Baba Yaga", "Krampus", "Perchta"],
  ["Qual criatura do folclore alpino castiga crianças malcomportadas no Natal?", "Krampus", "Befana", "Tomte", "Olentzero"],
  ["Como o Papai Noel é chamado na França?", "Père Noël", "Sinterklaas", "Weihnachtsmann", "Babbo Natale"],
  ['Em "Um Conto de Natal", de Dickens, qual é o nome do sócio falecido de Scrooge?', "Jacob Marley", "Bob Cratchit", "Fred", "Fezziwig"],
  ['Qual é o nome do menino doente em "Um Conto de Natal"?', "Tiny Tim", "Oliver", "Pip", "David"],
  ["Além de Marley, quantos espíritos visitam Scrooge?", "Três", "Dois", "Quatro", "Cinco"],

  // O nascimento de Jesus
  ["Em qual cidade Jesus nasceu?", "Belém", "Nazaré", "Jerusalém", "Jericó"],
  ["Quais presentes os magos levaram a Jesus?", "Ouro, incenso e mirra", "Ouro, prata e marfim", "Incenso, azeite e vinho", "Mirra, pão e mel"],
  ["Qual rei mandou matar os meninos de Belém?", "Herodes", "Pilatos", "Davi", "Salomão"],
  ["Qual anjo anunciou a Maria que ela seria mãe de Jesus?", "Gabriel", "Miguel", "Rafael", "Uriel"],
  ["Quais evangelhos narram o nascimento de Jesus?", "Mateus e Lucas", "Marcos e João", "Lucas e João", "Mateus e Marcos"],
  ["O que guiou os magos até Jesus?", "Uma estrela", "Um anjo", "Uma nuvem", "Um pastor"],
  ["Para qual país José, Maria e Jesus fugiram?", "Egito", "Babilônia", "Pérsia", "Síria"],
  ["Por que José e Maria viajaram a Belém?", "Para o recenseamento ordenado por César Augusto", "Para uma festa religiosa", "Para visitar parentes", "Para fugir de Herodes"],
  ["Segundo Lucas, quem recebeu do anjo o anúncio do nascimento naquela noite?", "Os pastores", "Os magos", "Os sacerdotes", "Os soldados romanos"],
  ["Qual parente Maria visitou depois da anunciação?", "Isabel", "Ana", "Marta", "Sara"],
];

runQuizSeed({
  title: "Natal Sarados",
  description:
    "50 perguntas sobre filmes, músicas, tradições e a história do Natal. Quem será o Sarado?",
  questions: PERGUNTAS,
});
