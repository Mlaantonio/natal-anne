import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pin: string }> }
) {
  try {
    const { pin } = await params;
    const { action } = await request.json(); // "NEXT_QUESTION" | "SHOW_LEADERBOARD"

    const room = await prisma.gameRoom.findUnique({
      where: { pin },
      include: {
        quiz: {
          include: {
            questions: {
              orderBy: { order: "asc" },
              include: {
                options: {
                  orderBy: { order: "asc" },
                  select: { id: true, text: true, order: true }, // Não envia isCorrect para o cliente!
                },
              },
            },
          },
        },
      },
    });

    if (!room) {
      return NextResponse.json({ error: "Sala não encontrada." }, { status: 404 });
    }

    // 1. Exibir o pódio parcial após o término da rodada atual
    if (action === "SHOW_LEADERBOARD") {
      const updatedRoom = await prisma.gameRoom.update({
        where: { id: room.id },
        data: { status: "LEADERBOARD" },
      });

      const leaderboard = await prisma.roomPlayer.findMany({
        where: { roomId: room.id },
        orderBy: { score: "desc" },
        take: 10,
        select: { id: true, nickname: true, avatar: true, score: true },
      });

      await pusherServer.trigger(`room-${pin}`, "round-leaderboard", {
        leaderboard,
        currentQuestion: updatedRoom.currentQuestion,
        totalQuestions: room.quiz.questions.length,
      });

      return NextResponse.json({ status: "LEADERBOARD", leaderboard });
    }

    // 2. Avançar para a próxima pergunta (ou finalizar o jogo se acabaram as perguntas)
    if (action === "NEXT_QUESTION") {
      const nextIndex = room.currentQuestion + 1;
      const nextQuestion = room.quiz.questions[nextIndex - 1];

      if (!nextQuestion) {
        await prisma.gameRoom.update({
          where: { id: room.id },
          data: { status: "FINISHED", endedAt: new Date() },
        });

        const finalPodium = await prisma.roomPlayer.findMany({
          where: { roomId: room.id },
          orderBy: { score: "desc" },
          select: { id: true, nickname: true, avatar: true, score: true },
        });

        await pusherServer.trigger(`room-${pin}`, "game-finished", {
          podium: finalPodium,
        });

        return NextResponse.json({ status: "FINISHED", podium: finalPodium });
      }

      const now = new Date();
      await prisma.gameRoom.update({
        where: { id: room.id },
        data: {
          status: "IN_PROGRESS",
          currentQuestion: nextIndex,
          questionStartedAt: now,
        },
      });

      await pusherServer.trigger(`room-${pin}`, "question-started", {
        questionNumber: nextIndex,
        totalQuestions: room.quiz.questions.length,
        question: nextQuestion,
        startedAt: now.toISOString(),
      });

      return NextResponse.json({ status: "IN_PROGRESS", question: nextQuestion });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (error) {
    console.error("Erro ao atualizar estado da sala:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}