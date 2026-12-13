import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { HostRoomClient } from "./HostRoomClient";

export const dynamic = "force-dynamic";

export default async function SalaApresentadorPage({
  params,
}: {
  params: Promise<{ pin: string }>;
}) {
  const { pin } = await params;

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
                select: { id: true, text: true, order: true },
              },
            },
          },
        },
      },
      players: {
        orderBy: { score: "desc" },
        select: { id: true, nickname: true, avatar: true, score: true },
      },
    },
  });

  if (!room) {
    notFound();
  }

  return (
    <HostRoomClient
      pin={room.pin}
      quizTitle={room.quiz.title}
      initialStatus={room.status}
      initialPlayers={room.players}
      questions={room.quiz.questions}
    />
  );
}