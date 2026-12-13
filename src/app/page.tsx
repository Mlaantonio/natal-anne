import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Play, LogIn, LayoutDashboard, Globe, Users, Clock } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HomeMusic } from "@/components/HomeMusic";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const session = await getCurrentUser();

  // Busca apenas quizzes marcados como públicos para visitantes e logados
  const publicQuizzes = await prisma.quiz.findMany({
    where: { isPublic: true },
    orderBy: { createdAt: "desc" },
    include: {
      author: { select: { name: true } },
      _count: { select: { questions: true } },
    },
  });

  return (
    <div className="min-h-screen text-ivory-900">
      {/* Música de fundo com botão de liga/desliga */}
      <HomeMusic />

      {/* Cabeçalho */}
      <header className="border-b border-gold-200 bg-ivory-50/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" aria-label="Página inicial">
            <BrandLogo size="md" />
          </Link>

          <nav className="flex items-center gap-4">
            {session ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-lg bg-gold-shine px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <LayoutDashboard className="h-4 w-4" />
                Meu Painel ({session.user.name})
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 rounded-lg bg-gold-shine px-4 py-2 text-sm font-semibold text-white transition hover:brightness-110"
              >
                <LogIn className="h-4 w-4" />
                Entrar / Criar Conta
              </Link>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {/* Abertura animada do Natal da Anne */}
        <div className="mx-auto mb-10 w-full overflow-hidden rounded-2xl border border-gold-200 md:w-3/5 shadow-2xl shadow-gold-900/15">
          {/* eslint-disable-next-line @next/next/no-img-element -- GIF animado: servido sem otimização */}
          <img
            src="/brand/natal-da-anne.gif"
            alt="Natal da Anne — Quiz de Natal"
            width={640}
            height={360}
            className="block aspect-video w-full object-cover"
          />
        </div>

        {/* Hero + Entrada rápida via PIN */}
        <section className="mb-14 rounded-2xl border border-ivory-200 bg-gradient-to-br from-gold-50 via-white to-ivory-50 p-8 md:p-12">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Quizzes em grupo com pódio.
              </h1>
              <p className="mt-4 text-ivory-700">
                Entre em uma partida escaneando o QR Code da tela principal ou jogue qualquer quiz público abaixo sem precisar de cadastro.
              </p>
            </div>

            {/* Formulário de entrada na sala por PIN */}
            <form
              action="/jogar"
              method="GET"
              className="rounded-xl border border-ivory-300 bg-ivory-50 p-6 shadow-xl"
            >
              <label htmlFor="pin" className="block text-sm font-medium text-ivory-700">
                Tem um código de sala (PIN)?
              </label>
              <div className="mt-2 flex gap-3">
                <input
                  id="pin"
                  name="pin"
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Ex: 482910"
                  className="w-full rounded-lg border border-ivory-300 bg-white px-4 py-3 text-center text-lg font-bold tracking-widest text-ivory-900 placeholder-ivory-400 focus:border-gold-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-emerald-600 px-6 py-3 font-bold text-white transition hover:bg-emerald-500"
                >
                  Entrar
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* Catálogo de Quizzes Públicos */}
        <section>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-700" />
              <h2 className="text-2xl font-bold">Quizzes Públicos</h2>
            </div>
            <span className="text-sm text-ivory-600">
              {publicQuizzes.length} disponíveis para jogar agora
            </span>
          </div>

          {publicQuizzes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ivory-200 p-12 text-center text-ivory-600">
              Nenhum quiz público cadastrado ainda. Faça login para criar o primeiro!
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {publicQuizzes.map((quiz) => (
                <div
                  key={quiz.id}
                  className="flex flex-col justify-between rounded-xl border border-ivory-200 bg-white p-6 transition hover:border-gold-300"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                        Público
                      </span>
                      <span className="flex items-center gap-1 text-xs text-ivory-600">
                        <Clock className="h-3.5 w-3.5" />
                        {quiz._count.questions} perguntas
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-ivory-900">{quiz.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-ivory-600">
                      {quiz.description || "Sem descrição."}
                    </p>
                  </div>

                  <div className="mt-6 border-t border-ivory-200 pt-4">
                    <div className="mb-4 flex items-center gap-1.5 text-xs text-ivory-600">
                      <Users className="h-3.5 w-3.5" />
                      Criado por {quiz.author.name}
                    </div>

                    {/* Botão que iniciará uma sala ao vivo para este quiz */}
                    <Link
                      href={`/sala/nova?quizId=${quiz.id}`}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-gold-shine px-4 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                    >
                      <Play className="h-4 w-4" />
                      Iniciar Sala com QR Code
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}