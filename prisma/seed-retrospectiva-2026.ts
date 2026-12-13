/**
 * Seed do quiz "Retrospectiva 2026" (32 perguntas).
 *
 * Uso:
 *   SEED_AUTHOR_EMAIL="seu-email@exemplo.com" npx tsx prisma/seed-retrospectiva-2026.ts
 * (ou defina SEED_AUTHOR_EMAIL no .env)
 *
 * Em PERGUNTAS, a PRIMEIRA alternativa de cada pergunta é a correta.
 * Ao gravar no banco, as alternativas são embaralhadas.
 */
import { runQuizSeed, type QuizQuestion } from "./seed-helpers";

// [pergunta, alternativa correta, ...alternativas erradas]
const PERGUNTAS: QuizQuestion[] = [
  // Esportes
  ["Qual seleção venceu a Copa do Mundo de 2026?", "Espanha", "Argentina", "França", "Brasil"],
  ["Qual foi o placar da final da Copa de 2026 entre Espanha e Argentina?", "1 a 0, na prorrogação", "2 a 1, no tempo normal", "0 a 0, decidido nos pênaltis", "3 a 1, no tempo normal"],
  ["Quem marcou o gol do título da Espanha na final?", "Ferran Torres", "Lamine Yamal", "Rodri", "Pedri"],
  ["Quem foi o artilheiro da Copa de 2026, com 10 gols?", "Kylian Mbappé", "Lionel Messi", "Erling Haaland", "Harry Kane"],
  ["Quantas seleções disputaram a Copa de 2026, a maior da história?", "48", "32", "40", "64"],
  ["Qual seleção eliminou o Brasil nas oitavas de final da Copa de 2026?", "Noruega", "França", "Inglaterra", "Croácia"],
  ["Quem deu ao Brasil sua primeira medalha em Olimpíadas de Inverno, em Milão-Cortina 2026?", "Lucas Pinheiro Braathen", "Nicole Silveira", "Pat Burgener", "Edson Bindilatti"],
  ["Qual país liderou o quadro de medalhas das Olimpíadas de Inverno de 2026?", "Noruega", "Estados Unidos", "Itália", "Alemanha"],
  ["Quem foi campeão mundial de Fórmula 1 em 2026, tornando-se o mais jovem da história?", "Kimi Antonelli", "Lando Norris", "Max Verstappen", "Oscar Piastri"],
  ["Qual clube venceu a Libertadores de 2026?", "Palmeiras", "Flamengo", "River Plate", "Botafogo"],
  ["Qual clube foi campeão brasileiro de 2026?", "Flamengo", "Palmeiras", "Cruzeiro", "Fluminense"],

  // Cinema
  ["Qual filme venceu o Oscar de Melhor Filme em 2026?", "Uma Batalha Após a Outra", "O Agente Secreto", "Pecadores", "Hamnet"],
  ["Quem levou o Oscar de Melhor Direção em 2026?", "Paul Thomas Anderson", "Ryan Coogler", "Chloé Zhao", "Kleber Mendonça Filho"],
  ["Quem venceu o Oscar de Melhor Ator em 2026?", 'Michael B. Jordan, por "Pecadores"', 'Timothée Chalamet, por "Marty Supreme"', 'Leonardo DiCaprio, por "Uma Batalha Após a Outra"', 'Ethan Hawke, por "Blue Moon"'],
  ['Quem ganhou o Oscar de Melhor Atriz em 2026, por "Hamnet"?', "Jessie Buckley", "Emma Stone", "Renate Reinsve", "Rose Byrne"],
  ['Qual filme superou "O Agente Secreto" no Oscar de Melhor Filme Internacional?', "Valor Sentimental (Noruega)", "Foi Apenas um Acidente (França)", "Sirât (Espanha)", "A Voz de Hind Rajab (Tunísia)"],
  ["Qual animação venceu o Oscar de 2026?", "Guerreiras do K-Pop", "Zootopia 2", "Elio", "Arco"],

  // Música e entretenimento
  ["Quem venceu o Grammy de Álbum do Ano em 2026, com um disco em espanhol?", "Bad Bunny", "Kendrick Lamar", "Sabrina Carpenter", "Lady Gaga"],
  ["Quais brasileiros ganharam o Grammy de Melhor Álbum de Música Global em 2026?", "Caetano Veloso e Maria Bethânia", "Gilberto Gil e Milton Nascimento", "Anitta e Ludmilla", "Marisa Monte e Seu Jorge"],
  ["Qual rapper se tornou o maior vencedor de Grammys entre os rappers, superando Jay-Z?", "Kendrick Lamar", "Drake", "Kanye West", "Eminem"],
  ["Quem comandou o show do intervalo do Super Bowl LX, em fevereiro de 2026?", "Bad Bunny", "Taylor Swift", "Shakira", "Beyoncé"],
  ["Qual time venceu o Super Bowl LX?", "Seattle Seahawks", "New England Patriots", "Kansas City Chiefs", "Philadelphia Eagles"],
  ["Qual país venceu o Eurovision 2026, em Viena?", "Bulgária", "Israel", "Finlândia", "Romênia"],

  // Ciência e espaço
  ["Qual missão da NASA levou astronautas ao redor da Lua em abril de 2026?", "Artemis II", "Artemis I", "Apollo 18", "Gateway I"],
  ["Qual é o nome da nave que levou a tripulação da Artemis II?", "Orion", "Dragon", "Starliner", "Soyuz"],
  ["Além dos três americanos, de qual país era o quarto astronauta da Artemis II?", "Canadá", "Japão", "Reino Unido", "Brasil"],
  ["Quem foi o comandante da missão Artemis II?", "Reid Wiseman", "Victor Glover", "Christina Koch", "Jeremy Hansen"],
  ["Quanto tempo durou a viagem da Artemis II ao redor da Lua?", "10 dias", "3 dias", "21 dias", "30 dias"],
  ["Em qual oceano a cápsula da Artemis II pousou na volta à Terra?", "Pacífico", "Atlântico", "Índico", "Ártico"],
  ["Em 12 de agosto de 2026, qual país europeu viu seu primeiro eclipse solar total no continente em mais de um século?", "Espanha", "Itália", "França", "Grécia"],

  // Games
  ["Em que data foi lançado o jogo GTA 6?", "19 de novembro de 2026", "26 de maio de 2026", "17 de setembro de 2026", "25 de dezembro de 2026"],
  ["Quantos anos separam o lançamento do GTA 5 e o do GTA 6?", "13 anos", "10 anos", "8 anos", "15 anos"],
];

runQuizSeed({
  title: "Retrospectiva 2026",
  description:
    "Copa, Oscar, Grammy, Artemis II, GTA 6 e mais: quanto você lembra do que rolou em 2026?",
  questions: PERGUNTAS,
});
