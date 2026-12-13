import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Iniciando seed do banco de dados...");

  const passwordHash = await bcrypt.hash("Abc123", 10);

  // 1. Cria ou atualiza o usuário de teste
  const user = await prisma.user.upsert({
    where: { email: "admin@quiz.com" },
    update: { passwordHash },
    create: {
      name: "Criador Teste",
      email: "admin@quiz.com",
      passwordHash,
    },
  });

  console.log(`Usuário pronto: ${user.email} (senha: Abc123)`);

  // Limpa quizzes antigos desse usuário para evitar duplicação ao reexecutar o seed
  await prisma.quiz.deleteMany({
    where: { authorId: user.id },
  });

  // 2. Cria um Quiz PÚBLICO (aparece na Home para usuários não logados)
  const publicQuiz = await prisma.quiz.create({
    data: {
      title: "Tecnologia & Programação Web",
      description:
        "Quiz público rápido para testar conhecimentos sobre React, Next.js e bancos de dados.",
      isPublic: true,
      authorId: user.id,
      questions: {
        create: [
          {
            text: "Qual comando do Prisma sincroniza o schema.prisma e cria os arquivos de histórico?",
            order: 1,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "npx prisma migrate dev", isCorrect: true, order: 0 },
                { text: "npx prisma sync", isCorrect: false, order: 1 },
                { text: "npx prisma build", isCorrect: false, order: 2 },
                { text: "npx prisma deploy-local", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Onde o Next.js App Router executa os Server Components por padrão?",
            order: 2,
            timeLimit: 15,
            points: 1000,
            options: {
              create: [
                { text: "Apenas no navegador do cliente", isCorrect: false, order: 0 },
                { text: "No servidor antes de enviar o HTML/RSC", isCorrect: true, order: 1 },
                { text: "Dentro de um Service Worker", isCorrect: false, order: 2 },
                { text: "No banco de dados PostgreSQL", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Qual atributo de cookie impede que scripts JavaScript (XSS) leiam o token JWT?",
            order: 3,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "SameSite=None", isCorrect: false, order: 0 },
                { text: "Max-Age=3600", isCorrect: false, order: 1 },
                { text: "HttpOnly", isCorrect: true, order: 2 },
                { text: "Domain=localhost", isCorrect: false, order: 3 },
              ],
            },
          },
        ],
      },
    },
  });

  // 3. Cria um Quiz PRIVADO (visível apenas no Dashboard do usuário logado)
  const privateQuiz = await prisma.quiz.create({
    data: {
      title: "Desafio Interno da Equipe (Privado)",
      description:
        "Quiz exclusivo para partidas fechadas via QR Code com a equipe.",
      isPublic: false,
      authorId: user.id,
      questions: {
        create: [
          {
            text: "Qual fator multiplica a pontuação além de acertar a resposta?",
            order: 1,
            timeLimit: 15,
            points: 1000,
            options: {
              create: [
                { text: "A velocidade da resposta", isCorrect: true, order: 0 },
                { text: "A ordem alfabética do nickname", isCorrect: false, order: 1 },
                { text: "O modelo do celular", isCorrect: false, order: 2 },
                { text: "O número de letras da pergunta", isCorrect: false, order: 3 },
              ],
            },
          },
          {
            text: "Qual o protocolo ideal para comunicação bidirecional instantânea em sala de jogo?",
            order: 2,
            timeLimit: 20,
            points: 1000,
            options: {
              create: [
                { text: "FTP", isCorrect: false, order: 0 },
                { text: "SMTP", isCorrect: false, order: 1 },
                { text: "WebSocket", isCorrect: true, order: 2 },
                { text: "POP3", isCorrect: false, order: 3 },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Quiz público criado: "${publicQuiz.title}"`);
  console.log(`Quiz privado criado: "${privateQuiz.title}"`);
  console.log("Seed concluído com sucesso!");
}

main()
  .catch((e) => {
    console.error("Erro ao rodar seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });