import { redirect, notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

function generatePin(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export default async function NovaSalaPage({
  searchParams,
}: {
  searchParams: Promise<{ quizId?: string }>;
}) {
  const { quizId } = await searchParams;

  if (!quizId) {
    redirect("/");
  }

  const auth = await getCurrentUser();

  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
  });

  if (!quiz) {
    notFound();
  }

  // Se o quiz for privado, só o criador logado pode abrir sala
  if (!quiz.isPublic && quiz.authorId !== auth?.user.id) {
    redirect("/login");
  }

  let pin = generatePin();
  while (await prisma.gameRoom.findUnique({ where: { pin } })) {
    pin = generatePin();
  }

  await prisma.gameRoom.create({
    data: {
      pin,
      quizId: quiz.id,
      hostId: auth?.user.id ?? null,
      status: "WAITING",
    },
  });

  redirect(`/sala/${pin}`);
}