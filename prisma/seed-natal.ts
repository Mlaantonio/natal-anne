import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Cadastrando Quiz de Natal...");

  // O autor do quiz deve ser uma conta já cadastrada no site.
  // Informe o e-mail dela na variável SEED_AUTHOR_EMAIL (ex.: no .env).
  const authorEmail = process.env.SEED_AUTHOR_EMAIL;
  if (!authorEmail) {
    throw new Error("Defina SEED_AUTHOR_EMAIL com o e-mail do autor do quiz.");
  }

  const user = await prisma.user.findUnique({ where: { email: authorEmail } });
  if (!user) {
    throw new Error(`Nenhum usuário encontrado com o e-mail ${authorEmail}.`);
  }

  const natalQuiz = await prisma.quiz.create({
    data: {
      title: "Especial de Natal: Tradições, Filmes e Curiosidades",
      description:
        "Quiz temático de Natal para reunir a família e os amigos em tempo real!",
      isPublic: true, // Público para aparecer direto na página inicial
      authorId: user.id,
      questions: {
        create: [
          {
            text: "Em qual país surgiu a tradição de montar e decorar a árvore de Natal?",
            order: 1,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "Alemanha", isCorrect: true, order: 0 },
                { text: "Estados Unidos", isCorrect: false, order: 1 },
                { text: "Itália", isCorrect: false, order: 2 },
                { text: "Finlândia", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Qual destas renas do Papai Noel é famosa por ter o nariz vermelho brilhante?",
            order: 2,
            timeLimit: 15,
            points: 1000,
            options: {
              create: [
                { text: "Cometa", isCorrect: false, order: 0 },
                { text: "Rudolph (Rodolfo)", isCorrect: true, order: 1 },
                { text: "Relâmpago", isCorrect: false, order: 2 },
                { text: "Cupido", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "No filme clássico 'Esqueceram de Mim', para onde a família de Kevin viaja no Natal?",
            order: 3,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "Londres", isCorrect: false, order: 0 },
                { text: "Nova York", isCorrect: false, order: 1 },
                { text: "Paris", isCorrect: true, order: 2 },
                { text: "Roma", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Qual figura histórica inspirou a lenda original do Papai Noel?",
            order: 4,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "São Francisco de Assis", isCorrect: false, order: 0 },
                { text: "São Nicolau de Mira", isCorrect: true, order: 1 },
                { text: "São Jorge", isCorrect: false, order: 2 },
                { text: "São Pedro", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Na canção tradicional 'Jingle Bells', qual meio de transporte é mencionado no refrão?",
            order: 5,
            timeLimit: 15,
            points: 1000,
            options: {
              create: [
                { text: "Trem expresso", isCorrect: false, order: 0 },
                { text: "Carruagem real", isCorrect: false, order: 1 },
                { text: "Trenó aberto puxado por um cavalo", isCorrect: true, order: 2 },
                { text: "Barco a vapor", isCorrect: false, order: 3 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Quiz criado com sucesso: "${natalQuiz.title}" (ID: ${natalQuiz.id})`);
}

main()
  .catch((e) => {
    console.error("Erro ao rodar seed de Natal:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });