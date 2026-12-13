import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

function generatePin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  try {
    const { quizId } = await request.json();
    const auth = await getCurrentUser();

    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
    });

    if (!quiz) {
      return NextResponse.json({ error: "Quiz não encontrado." }, { status: 404 });
    }

    // Bloqueia abertura de quiz privado se não for o dono logado
    if (!quiz.isPublic && quiz.authorId !== auth?.user.id) {
      return NextResponse.json(
        { error: "Acesso negado a este quiz privado." },
        { status: 403 }
      );
    }

    let pin = generatePin();
    while (await prisma.gameRoom.findUnique({ where: { pin } })) {
      pin = generatePin();
    }

    const room = await prisma.gameRoom.create({
      data: {
        pin,
        quizId: quiz.id,
        hostId: auth?.user.id ?? null,
        status: "WAITING",
      },
    });

    return NextResponse.json({ room }, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar sala:", error);
    return NextResponse.json({ error: "Erro ao abrir sala." }, { status: 500 });
  }
}