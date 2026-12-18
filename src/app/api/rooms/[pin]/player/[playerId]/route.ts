import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";

/**
 * Estado atual de um jogador na sala.
 * Usado para reconectar o celular do jogador após recarregar a página.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ pin: string; playerId: string }> }
) {
  try {
    const { pin, playerId } = await params;

    const player = await prisma.roomPlayer.findFirst({
      where: { id: playerId, room: { pin } },
      select: {
        id: true,
        nickname: true,
        avatar: true,
        score: true,
        room: {
          select: {
            id: true,
            status: true,
            currentQuestion: true,
            questionStartedAt: true,
            quiz: {
              select: {
                questions: {
                  orderBy: { order: "asc" },
                  select: {
                    id: true,
                    text: true,
                    timeLimit: true,
                    options: {
                      orderBy: { order: "asc" },
                      select: { id: true, text: true, order: true }, // Sem isCorrect!
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!player) {
      return NextResponse.json({ error: "Jogador não encontrado." }, { status: 404 });
    }

    const { room } = player;

    // Colocação atual: quantos jogadores têm mais pontos + 1
    const ahead = await prisma.roomPlayer.count({
      where: { roomId: room.id, score: { gt: player.score } },
    });

    // Pergunta ativa, se houver, e a resposta do jogador para ela
    let question = null;
    let answer = null;
    let timeUp = false;
    let correctOption: { text: string; order: number } | null = null;

    if (room.status === "IN_PROGRESS" && room.currentQuestion > 0) {
      question = room.quiz.questions[room.currentQuestion - 1] ?? null;

      if (question) {
        answer = await prisma.playerAnswer.findUnique({
          where: { playerId_questionId: { playerId, questionId: question.id } },
          select: { isCorrect: true, pointsEarned: true },
        });

        if (room.questionStartedAt) {
          const deadline = room.questionStartedAt.getTime() + question.timeLimit * 1000;
          timeUp = Date.now() > deadline;
        }

        // Só revela a alternativa correta depois que o jogador respondeu ou o tempo acabou
        if (answer || timeUp) {
          correctOption = await prisma.option.findFirst({
            where: { questionId: question.id, isCorrect: true },
            select: { text: true, order: true },
          });
        }
      }
    }

    return NextResponse.json({
      player: {
        id: player.id,
        nickname: player.nickname,
        avatar: player.avatar,
        score: player.score,
      },
      roomStatus: room.status,
      question,
      answer,
      timeUp,
      correctOption,
      rank: { position: ahead + 1, score: player.score },
    });
  } catch (error) {
    console.error("Erro ao buscar estado do jogador:", error);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

/**
 * O jogador sai da sala: remove o jogador (e suas respostas) e avisa a tela
 * do apresentador para tirá-lo da lista e do ranking.
 */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ pin: string; playerId: string }> }
) {
  try {
    const { pin, playerId } = await params;

    const player = await prisma.roomPlayer.findFirst({
      where: { id: playerId, room: { pin } },
      select: { id: true },
    });

    // Já não está na sala: trata como sucesso para o celular poder limpar a sessão
    if (!player) {
      return NextResponse.json({ ok: true, alreadyGone: true });
    }

    await prisma.roomPlayer.delete({ where: { id: player.id } });

    await pusherServer.trigger(`room-${pin}`, "player-left", { playerId: player.id });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Erro ao remover jogador da sala:", error);
    return NextResponse.json({ error: "Erro ao sair da sala." }, { status: 500 });
  }
}
