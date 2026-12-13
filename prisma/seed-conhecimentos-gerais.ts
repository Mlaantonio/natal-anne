/**
 * Seed do quiz "Conhecimentos Gerais" (30 perguntas).
 *
 * Uso:
 *   SEED_AUTHOR_EMAIL="seu-email@exemplo.com" npx tsx prisma/seed-conhecimentos-gerais.ts
 * (ou defina SEED_AUTHOR_EMAIL no .env)
 *
 * Em PERGUNTAS, a PRIMEIRA alternativa de cada pergunta é a correta.
 * Ao gravar no banco, as alternativas são embaralhadas.
 */
import { runQuizSeed, type QuizQuestion } from "./seed-helpers";

// [pergunta, alternativa correta, ...alternativas erradas]
const PERGUNTAS: QuizQuestion[] = [
  ["Capitu e Bentinho são personagens de qual romance de Machado de Assis?", "Dom Casmurro", "Memórias Póstumas de Brás Cubas", "Quincas Borba", "Esaú e Jacó"],
  ["O otoscópio serve para analisar qual parte do corpo?", "O ouvido", "Os olhos", "A garganta", "As fossas nasais"],
  ['Que animal é Manny, da animação "A Era do Gelo"?', "Mamute", "Tigre-dentes-de-sabre", "Preguiça-gigante", "Rinoceronte-lanudo"],
  ["Qual o nome do jogador que deu uma cabeçada em Materazzi e foi expulso na final da Copa de 2006?", "Zinedine Zidane", "Thierry Henry", "Patrick Vieira", "Franck Ribéry"],
  ["Qual é a moeda oficial da Croácia desde 2023?", "Euro", "Kuna", "Dinar", "Florin"],
  ["Como se chamava o movimento surgido entre 1984 e 1985, no Brasil, que lutava pelo voto direto?", "Diretas Já", "Cara-Pintadas", "Movimento Constitucionalista", "Campanha da Legalidade"],
  ['Que precursor do Cinema Novo no Brasil tem, entre seus filmes, obras baseadas em "Memórias do Cárcere", "Jubiabá" e "A Terceira Margem do Rio"?', "Nelson Pereira dos Santos", "Glauber Rocha", "Cacá Diegues", "Anselmo Duarte"],
  ["Enquanto os telescópios de refração usam lentes, os de reflexão usam o quê?", "Espelhos", "Prismas", "Cristais de quartzo", "Filtros polarizadores"],
  ["Qual era o apelido do vocalista da banda Charlie Brown Jr.?", "Chorão", "Champignon", "Marcão", "Pelado"],
  ["FURIA Esports é um time brasileiro tradicionalmente famoso em qual jogo de eSports?", "Counter-Strike", "League of Legends", "Dota 2", "Overwatch"],
  ["Em que estado brasileiro fica a cidade de Flor do Sertão?", "Santa Catarina", "Rio Grande do Sul", "Paraná", "Mato Grosso do Sul"],
  ['Que mar os romanos chamavam de "Mare Nostrum"?', "O mar Mediterrâneo", "O mar Negro", "O mar Adriático", "O mar Egeu"],
  ["Que cineasta japonês, um dos mais celebrados em seu país, trabalhou por mais de 50 anos, influenciou vários diretores e tornou-se mundialmente consagrado?", "Akira Kurosawa", "Hayao Miyazaki", "Yasujirō Ozu", "Takeshi Kitano"],
  ["O que mede a escala Richter?", "A intensidade de terremotos", "A velocidade dos ventos em furacões", "A temperatura de erupções vulcânicas", "A profundidade de fossas oceânicas"],
  ['Qual a nacionalidade da verdejante personagem "Fogo", da Liga da Justiça dos quadrinhos?', "Brasileira", "Norueguesa", "Colombiana", "Irlandesa"],
  ['O "Jazz Bear" é mascote de qual time da NBA?', "Utah Jazz", "Chicago Bulls", "Memphis Grizzlies", "New Orleans Pelicans"],
  ["Atacama, Gobi e Mojave são locais com qual tipo de clima?", "Desértico", "Semiárido", "Tropical seco", "Mediterrâneo"],
  ["Que nome tinha a construção que dividia a Alemanha em Alemanha Oriental e Alemanha Ocidental?", "Muro de Berlim", "Linha Maginot", "Cortina de Ferro", "Barreira de Potsdam"],
  ['Que escritor italiano escreveu "O Nome da Rosa", romance em que um monge franciscano investiga uma série de assassinatos?', "Umberto Eco", "Italo Calvino", "Primo Levi", "Alberto Moravia"],
  ["Se você multiplicar qualquer número por zero, qual será o resultado?", "Zero", "O próprio número", "Um", "Infinito"],
  ["Que personagem que tem a cabeça flamejante foi interpretado por Nicolas Cage no cinema?", "O Motoqueiro Fantasma", "Hellboy", "Spawn", "Tocha Humana"],
  ["O que se usa na prática de BMX?", "Bicicleta", "Skate", "Patins inline", "Patinete"],
  ["A Antártida e a região norte do Ártico possuem que tipo de clima?", "Polar", "Subártico", "Tundra", "Frio de montanha"],
  ["Em 1991 aconteceu a Guerra do Golfo. Quem era o chefe de Estado do Iraque na época?", "Saddam Hussein", "Muammar Gaddafi", "Bashar al-Assad", "Ruhollah Khomeini"],
  ["Como se chama o poema constituído de 14 versos distribuídos em 4 estrofes?", "Soneto", "Haicai", "Ode", "Elegia"],
  ["Como se chama o conjunto dos números inteiros positivos (ou não negativos)?", "Números naturais", "Números racionais", "Números irracionais", "Números reais"],
  ["Que cantor famoso Rami Malek interpretou no cinema, papel que lhe garantiu um Globo de Ouro e um Oscar?", "Freddie Mercury", "Elton John", "David Bowie", "Mick Jagger"],
  ["Que animal é usado na prática do hipismo?", "Cavalo", "Camelo", "Touro", "Cão"],
  ["O litoral sul da América do Sul, o sudoeste da Austrália e o noroeste da América do Norte possuem qual tipo de clima?", "Temperado", "Equatorial", "Subtropical", "Continental"],
  ['Quem cunhou o termo "Cortina de Ferro", em referência à fronteira que dividiu a Europa Ocidental do Leste Europeu após a Segunda Guerra Mundial?', "Winston Churchill", "Franklin D. Roosevelt", "Josef Stalin", "Charles de Gaulle"],
];

runQuizSeed({
  title: "Conhecimentos Gerais",
  description:
    "30 perguntas de literatura, história, ciência, esportes, cinema e geografia para testar a cultura geral da galera.",
  questions: PERGUNTAS,
});
