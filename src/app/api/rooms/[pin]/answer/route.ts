import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ pin: string }> }
) {
  try {
    const { pin } = await params;
    const { playerId, questionId, optionId } = await request.json();

    const room = await prisma.gameRoom.findUnique({
      where: { pin },
    });

    if (!room || room.status !== "IN_PROGRESS" || !room.questionStartedAt) {
      return NextResponse.json(
        { error: "Nenhuma pergunta ativa no momento." },
        { status: 400 }
      );
    }

    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { options: true },
    });

    if (!question) {
      return NextResponse.json({ error: "Pergunta inválida." }, { status: 404 });
    }

    const selectedOption = question.options.find((o) => o.id === optionId);
    if (!selectedOption) {
      return NextResponse.json({ error: "Alternativa inválida." }, { status: 400 });
    }

    // Cálculo do tempo de resposta no servidor em milissegundos
    const now = Date.now();
    const startedAt = room.questionStartedAt.getTime();
    const responseTimeMs = Math.max(0, now - startedAt);
    const timeLimitMs = question.timeLimit * 1000;

    if (responseTimeMs > timeLimitMs + 1500) {
      return NextResponse.json({ error: "Tempo esgotado!" }, { status: 400 });
    }

    // Fórmula de pontuação por velocidade (100% no instante 0s até 75% no limite do tempo)
    const MIN_SPEED_FACTOR = 0.75;
    let pointsEarned = 0;
    if (selectedOption.isCorrect) {
      const clampedTime = Math.min(responseTimeMs, timeLimitMs);
      const speedFactor = 1 - (1 - MIN_SPEED_FACTOR) * (clampedTime / timeLimitMs);
      pointsEarned = Math.round(question.points * speedFactor);
    }

    // Salva a resposta (impede resposta duplicada pela constraint @@unique)
    await prisma.playerAnswer.create({
      data: {
        playerId,
        questionId,
        optionId,
        responseTime: responseTimeMs,
        pointsEarned,
        isCorrect: selectedOption.isCorrect,
      },
    });

    // Atualiza a pontuação acumulada do jogador na sala
    if (pointsEarned > 0) {
      await prisma.roomPlayer.update({
        where: { id: playerId },
        data: { score: { increment: pointsEarned } },
      });
    }

    // Conta quantos já responderam esta pergunta para avisar a tela principal
    const answersCount = await prisma.playerAnswer.count({
      where: { questionId, player: { roomId: room.id } },
    });

    await pusherServer.trigger(`room-${pin}`, "answer-received", {
      answersCount,
    });

    // Alternativa correta, exibida ao jogador para conferência
    const correct = question.options.find((o) => o.isCorrect);

    return NextResponse.json({
      isCorrect: selectedOption.isCorrect,
      pointsEarned,
      responseTimeMs,
      correctOption: correct ? { text: correct.text, order: correct.order } : null,
    });
  } catch (error) {
    console.error("Erro ao registrar resposta:", error);
    return NextResponse.json(
      { error: "Resposta já enviada ou erro interno." },
      { status: 400 }
    );
  }
}