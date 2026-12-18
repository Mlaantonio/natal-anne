/**
 * Seed do quiz "Quiz Bíblico: O Nascimento de Jesus" (15 perguntas).
 *
 * Uso:
 *   SEED_AUTHOR_EMAIL="seu-email@exemplo.com" npx tsx prisma/seed-nascimento-jesus.ts
 * (ou defina SEED_AUTHOR_EMAIL no .env)
 *
 * Em PERGUNTAS, a PRIMEIRA alternativa de cada pergunta é a correta e o
 * número no fim é a pontuação da pergunta (1000, 2000 ou 3000).
 * Ao gravar no banco, as alternativas são embaralhadas.
 */
import { runQuizSeed, type QuizQuestion } from "./seed-helpers";

// [pergunta, alternativa correta, ...alternativas erradas, pontos]
const PERGUNTAS: QuizQuestion[] = [
  // Fácil (1000 pontos)
  ["Em qual cidade Jesus nasceu, cumprindo a profecia de Miqueias?", "Belém", "Nazaré", "Jerusalém", "Cafarnaum", 1000],
  ["Qual anjo foi enviado por Deus para anunciar a Maria que ela conceberia Jesus?", "Gabriel", "Miguel", "Rafael", "Uriel", 1000],
  ["Onde Maria colocou o recém-nascido Jesus por não haver lugar para eles na hospedaria?", "Em uma manjedoura", "Em um berço de madeira", "Em uma cesta de junco", "Em uma tenda no pátio", 1000],
  ["Quais foram os três presentes levados pelos magos do Oriente ao menino Jesus?", "Ouro, incenso e mirra", "Prata, incenso e mirra", "Ouro, bronze e azeite", "Ouro, linho fino e bálsamo", 1000],
  ["Quem era o rei da Judeia que tentou descobrir onde Jesus havia nascido para matá-lo?", "Herodes, o Grande", "Pôncio Pilatos", "Herodes Antipas", "Caifás", 1000],

  // Médio (2000 pontos)
  ["Qual imperador romano decretou o recenseamento que levou José e Maria a Belém?", "César Augusto", "Tibério César", "Nero", "Júlio César", 2000],
  ["Para qual país José fugiu com Maria e o menino Jesus após um aviso do anjo em sonho?", "Egito", "Síria", "Babilônia", "Chipre", 2000],
  ["Quais foram os nomes dos pais de João Batista, o primo de Jesus nascido cerca de seis meses antes?", "Zacarias e Isabel", "Joaquim e Ana", "Simeão e Ana", "Elcana e Ana", 2000],
  ['Qual o significado do nome "Emanuel", citado por Mateus ao relacionar o nascimento de Jesus à profecia de Isaías?', "Deus conosco", "Deus salva", "Príncipe da paz", "Aquele que vem", 2000],
  ["Quantos dias após o nascimento Jesus foi circuncidado e recebeu oficialmente o seu nome?", "8 dias", "7 dias", "12 dias", "40 dias", 2000],

  // Difícil (3000 pontos)
  ["Quem era o governador da Síria quando ocorreu o recenseamento mencionado no Evangelho de Lucas?", "Quirino", "Pôncio Pilatos", "Félix", "Festo", 3000],
  ["Qual sacrifício de purificação José e Maria ofereceram no templo ao apresentar Jesus, indicando sua condição humilde?", "Um par de rolinhas ou dois pombinhos", "Um cordeiro de um ano", "Um novilho sem defeito", "Dois bodes para o sacrifício", 3000],
  ["De qual tribo de Israel era a profetisa Ana, que encontrou o menino Jesus no templo?", "Aser", "Judá", "Levi", "Benjamim", 3000],
  ["Qual foi o filho de Herodes que passou a reinar na Judeia, fazendo José preferir ir para a Galileia ao retornar do Egito?", "Arquelau", "Herodes Antipas", "Filipe", "Herodes Agripa", 3000],
  ["Qual é o nome do profeta do Antigo Testamento citado por Mateus em relação ao choro em Ramá após a matança dos meninos em Belém?", "Jeremias", "Isaías", "Ezequiel", "Oseias", 3000],
];

runQuizSeed({
  title: "Quiz Bíblico: O Nascimento de Jesus",
  description:
    "15 perguntas sobre o nascimento de Jesus, das mais fáceis às mais difíceis. Quanto mais difícil, mais pontos!",
  questions: PERGUNTAS,
  isPublic: true,
});
