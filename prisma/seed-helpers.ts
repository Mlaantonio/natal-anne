/**
 * Funções compartilhadas pelos seeds de quiz.
 *
 * Cada pergunta é [pergunta, alternativa correta, ...alternativas erradas],
 * opcionalmente seguida da pontuação da pergunta (sobrepõe `points`).
 * Ao gravar no banco, as alternativas são embaralhadas, então a correta
 * cai em uma posição (cor) aleatória a cada pergunta.
 */
import { PrismaClient } from "@prisma/client";

// Carrega o .env (Node 20.12+), sem depender de pacotes extras
try {
  process.loadEnvFile?.();
} catch {
  // sem .env: segue com as variáveis do ambiente
}

export type QuizQuestion =
  | [string, string, string, string, string]
  | [string, string, string, string, string, number];

export type QuizSeed = {
  title: string;
  description: string;
  questions: QuizQuestion[];
  timeLimit?: number; // segundos por pergunta (padrão 20)
  points?: number; // pontuação máxima por pergunta (padrão 1000)
  isPublic?: boolean; // padrão true
};

/** Embaralha uma cópia do array (Fisher–Yates). */
function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Cria o quiz no banco para o autor indicado em SEED_AUTHOR_EMAIL.
 * Recusa criar se já existir um quiz com o mesmo título para esse autor.
 */
export function runQuizSeed(seed: QuizSeed) {
  const prisma = new PrismaClient();

  async function main() {
    const { title, description, questions, timeLimit = 20, points = 1000, isPublic = true } = seed;
    console.log(`Cadastrando o quiz "${title}" com ${questions.length} perguntas...`);

    // O autor do quiz deve ser uma conta já cadastrada no site
    const authorEmail = process.env.SEED_AUTHOR_EMAIL;
    if (!authorEmail) {
      throw new Error("Defina SEED_AUTHOR_EMAIL com o e-mail do autor do quiz.");
    }

    const author = await prisma.user.findUnique({ where: { email: authorEmail } });
    if (!author) {
      throw new Error(`Nenhum usuário encontrado com o e-mail ${authorEmail}.`);
    }

    // Evita criar o mesmo quiz duas vezes
    const existing = await prisma.quiz.findFirst({
      where: { title, authorId: author.id },
      select: { id: true },
    });
    if (existing) {
      throw new Error(
        `O quiz "${title}" já existe para ${authorEmail} (ID: ${existing.id}). ` +
          "Apague-o pelo painel antes de rodar o seed de novo."
      );
    }

    const quiz = await prisma.quiz.create({
      data: {
        title,
        description,
        isPublic,
        authorId: author.id,
        questions: {
          create: questions.map(([text, correct, w1, w2, w3, questionPoints], index) => ({
            text,
            order: index + 1,
            timeLimit,
            points: questionPoints ?? points,
            options: {
              create: shuffle([
                { text: correct, isCorrect: true },
                ...[w1, w2, w3].map((w) => ({ text: w, isCorrect: false })),
              ]).map((option, order) => ({ ...option, order })),
            },
          })),
        },
      },
      include: { _count: { select: { questions: true } } },
    });

    console.log(
      `Quiz criado com sucesso: "${quiz.title}" (ID: ${quiz.id}) com ${quiz._count.questions} perguntas.`
    );
  }

  main()
    .catch((e) => {
      console.error(`Erro ao rodar o seed do quiz "${seed.title}":`, e);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
