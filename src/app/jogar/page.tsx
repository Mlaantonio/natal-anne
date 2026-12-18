"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { pusherClient } from "@/lib/pusher-client";
import { CheckCircle2, XCircle, Trophy, ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { AVATARS, preloadAvatars } from "@/lib/avatars";
import { preloadSounds, playSound, unlockSounds } from "@/lib/sound";
import { BrandLogo } from "@/components/BrandLogo";

type Question = {
  id: string;
  text: string;
  timeLimit: number;
  options: { id: string; text: string; order: number }[];
};

const BUTTON_STYLES = [
  "bg-rose-600 active:bg-rose-700",
  "bg-blue-600 active:bg-blue-700",
  "bg-amber-500 text-ivory-950 active:bg-amber-600",
  "bg-emerald-600 active:bg-emerald-700",
];

// Sessão salva no celular para reconectar após recarregar a página
const SESSION_KEY = "quiz-player-session";
type PlayerSession = { pin: string; playerId: string };

function readSession(urlPin: string): PlayerSession | null {
  if (typeof window === "undefined") return null;
  try {
    const saved = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (!saved?.pin || !saved?.playerId) return null;
    // Só reconecta se o link aberto for da mesma sala (ou não tiver PIN)
    if (urlPin && urlPin !== saved.pin) return null;
    return saved;
  } catch {
    return null;
  }
}

function JogadorContent() {
  const searchParams = useSearchParams();
  const initialPin = searchParams.get("pin") || "";

  const [savedSession] = useState(() => readSession(initialPin));
  const [restoring, setRestoring] = useState(savedSession !== null);
  const [pin, setPin] = useState(savedSession?.pin ?? initialPin);
  const [nickname, setNickname] = useState("");
  const [avatarIndex, setAvatarIndex] = useState(0);
  const avatar = AVATARS[avatarIndex];

  // Troca o avatar (-1 = anterior, +1 = próximo) com som de seleção
  function changeAvatar(step: number) {
    playSound("select", 0.6);
    setAvatarIndex((i) => (i + step + AVATARS.length) % AVATARS.length);
  }
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const [gameState, setGameState] = useState<
    "LOBBY" | "QUESTION" | "ANSWERED" | "LEADERBOARD" | "FINISHED"
  >("LOBBY");
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [answerResult, setAnswerResult] = useState<{
    isCorrect: boolean;
    pointsEarned: number;
    correctOption?: { text: string; order: number } | null;
  } | null>(null);
  const [myRank, setMyRank] = useState<{ position: number; score: number } | null>(null);

  // Pré-carrega os sons do jogo e todos os avatares do seletor
  useEffect(() => {
    preloadSounds();
    preloadAvatars();
  }, []);

  // Reconecta o jogador após recarregar a página
  useEffect(() => {
    if (!savedSession) return;
    let cancelled = false;

    fetch(`/api/rooms/${savedSession.pin}/player/${savedSession.playerId}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok) {
          // Jogador ou sala não existem mais: volta para a tela de entrada
          if (res.status === 404) localStorage.removeItem(SESSION_KEY);
          return;
        }

        const data = await res.json();
        if (cancelled) return;

        setNickname(data.player.nickname);
        const idx = AVATARS.indexOf(data.player.avatar);
        setAvatarIndex(idx === -1 ? 0 : idx);
        setMyRank(data.rank);

        if (data.roomStatus === "IN_PROGRESS" && data.question) {
          setCurrentQuestion(data.question);
          if (data.answer) {
            setAnswerResult({ ...data.answer, correctOption: data.correctOption });
            setGameState("ANSWERED");
          } else if (data.timeUp) {
            setAnswerResult({ isCorrect: false, pointsEarned: 0, correctOption: data.correctOption });
            setGameState("ANSWERED");
          } else {
            setGameState("QUESTION");
          }
        } else if (data.roomStatus === "LEADERBOARD") {
          setGameState("LEADERBOARD");
        } else if (data.roomStatus === "FINISHED") {
          setGameState("FINISHED");
        } else {
          setGameState("LOBBY");
        }

        setPlayerId(data.player.id);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setRestoring(false);
      });

    return () => {
      cancelled = true;
    };
  }, [savedSession]);

  // Escuta os eventos da sala assim que o jogador entra
  useEffect(() => {
    if (!playerId || !pin) return;

    const channel = pusherClient.subscribe(`room-${pin}`);

    channel.bind("question-started", (data: { question: Question }) => {
      setCurrentQuestion(data.question);
      setAnswerResult(null);
      setGameState("QUESTION");
    });

    channel.bind(
      "round-leaderboard",
      (data: { leaderboard: { id: string; score: number }[] }) => {
        const idx = data.leaderboard.findIndex((p) => p.id === playerId);
        if (idx !== -1) {
          setMyRank({ position: idx + 1, score: data.leaderboard[idx].score });
        }
        setGameState("LEADERBOARD");
      }
    );

    channel.bind(
      "game-finished",
      (data: { podium: { id: string; score: number }[] }) => {
        const idx = data.podium.findIndex((p) => p.id === playerId);
        if (idx !== -1) {
          setMyRank({ position: idx + 1, score: data.podium[idx].score });
        }
        setGameState("FINISHED");
      }
    );

    return () => {
      pusherClient.unsubscribe(`room-${pin}`);
    };
  }, [playerId, pin]);

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault();
    unlockSounds(); // o toque em "Entrar" libera o áudio no celular
    setError("");
    setJoining(true);

    try {
      const res = await fetch(`/api/rooms/${pin}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nickname, avatar }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível entrar na sala.");
        setJoining(false);
        return;
      }

      setPlayerId(data.player.id);
      setGameState("LOBBY");
      localStorage.setItem(
        SESSION_KEY,
        JSON.stringify({ pin, playerId: data.player.id } satisfies PlayerSession)
      );
    } catch {
      setError("Erro de rede.");
    } finally {
      setJoining(false);
    }
  }

  // Sai da sala: remove o jogador no servidor, apaga a sessão salva e volta ao cadastro
  const [leaving, setLeaving] = useState(false);
  async function handleLeave() {
    if (!playerId || leaving) return;
    if (!window.confirm("Sair da sala? Sua pontuação nesta partida será perdida.")) return;

    setLeaving(true);
    try {
      const res = await fetch(`/api/rooms/${pin}/player/${playerId}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setLeaving(false);
      window.alert("Não foi possível sair da sala. Verifique a conexão e tente de novo.");
      return;
    }

    localStorage.removeItem(SESSION_KEY);
    setPlayerId(null); // desconecta do canal da sala (efeito do Pusher)
    setGameState("LOBBY");
    setCurrentQuestion(null);
    setAnswerResult(null);
    setMyRank(null);
    setNickname("");
    setError("");
    setLeaving(false);
  }

  async function handleAnswer(optionId: string) {
    if (!playerId || !currentQuestion || gameState !== "QUESTION") return;

    setGameState("ANSWERED");

    const res = await fetch(`/api/rooms/${pin}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        playerId,
        questionId: currentQuestion.id,
        optionId,
      }),
    });

    const data = await res.json();
    if (res.ok) {
      playSound(data.isCorrect ? "correct" : "wrong", 0.8);
      setAnswerResult({
        isCorrect: data.isCorrect,
        pointsEarned: data.pointsEarned,
        correctOption: data.correctOption,
      });
    }
  }

  // Enquanto reconecta, evita mostrar o formulário de entrada
  if (restoring) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 text-ivory-700">
        Reconectando à sala...
      </div>
    );
  }

  // Tela 1: Formulário de entrada (PIN + Apelido)
  if (!playerId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 text-ivory-900">
        <form
          onSubmit={handleJoin}
          className="w-full max-w-sm space-y-4 rounded-2xl border border-ivory-200 bg-white p-6 shadow-xl"
        >
          <div className="flex justify-center">
            <BrandLogo size="md" />
          </div>
          <h1 className="text-gold text-center text-2xl font-black uppercase">
            Entrar no Quiz
          </h1>

          {error && (
            <div className="rounded-lg bg-red-500/15 p-3 text-center text-sm text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-ivory-600">
              PIN da Sala
            </label>
            <input
              type="text"
              required
              maxLength={6}
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 p-3 text-center font-mono text-xl font-bold tracking-widest text-ivory-900"
            />
          </div>

          <div>
            <label className="block text-center text-xs font-semibold uppercase text-ivory-600">
              Escolha seu Avatar
            </label>
            <div className="mt-2 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => changeAvatar(-1)}
                aria-label="Avatar anterior"
                className="rounded-full border border-ivory-300 bg-ivory-100 p-3 text-ivory-800 transition hover:bg-ivory-200 active:scale-90"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <Avatar
                id={avatar}
                size={144}
                alt={`Avatar ${avatarIndex + 1}`}
                priority
                className="border-4 border-gold-400 shadow-lg shadow-gold-500/30"
              />

              <button
                type="button"
                onClick={() => changeAvatar(1)}
                aria-label="Próximo avatar"
                className="rounded-full border border-ivory-300 bg-ivory-100 p-3 text-ivory-800 transition hover:bg-ivory-200 active:scale-90"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-ivory-500">
              {avatarIndex + 1} de {AVATARS.length}
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-ivory-600">
              Seu Apelido no Pódio
            </label>
            <input
              type="text"
              required
              maxLength={20}
              placeholder="Ex: Mario"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="mt-1 w-full rounded-xl border border-ivory-300 bg-ivory-50 p-3 text-center text-lg font-bold text-ivory-900 placeholder:text-ivory-900/25"
            />
          </div>

          <button
            type="submit"
            disabled={joining}
            className="w-full rounded-xl bg-emerald-600 py-3.5 text-lg font-extrabold text-white transition hover:bg-emerald-500 disabled:opacity-50"
          >
            {joining ? "Entrando..." : "Entrar na Partida"}
          </button>
        </form>
      </div>
    );
  }

  // Tela 2: Conectado, aguardando início ou exibição de respostas
  return (
    <div className="flex min-h-screen flex-col justify-between p-4 text-ivory-900">
      <header className="flex items-center justify-between border-b border-ivory-200 pb-3 text-sm">
        <span className="flex items-center gap-2 font-bold text-gold-700">
          <Avatar id={avatar} size={32} />
          {nickname}
        </span>
        <span className="flex items-center gap-3">
          <span className="font-mono text-ivory-600">PIN: {pin}</span>
          <button
            type="button"
            onClick={handleLeave}
            disabled={leaving}
            className="flex items-center gap-1 rounded-lg border border-gold-300 bg-gold-50 px-3 py-1.5 font-semibold text-gold-700 transition active:scale-95 disabled:opacity-50"
          >
            <LogOut className="h-4 w-4" />
            {leaving ? "Saindo..." : "Sair"}
          </button>
        </span>
      </header>

      <main className="my-auto py-6">
        {gameState === "LOBBY" && (
          <div className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 animate-pulse rounded-full bg-emerald-100 p-3 text-emerald-700">
              ✓
            </div>
            <h2 className="text-2xl font-extrabold">Você está na sala!</h2>
            <p className="mt-2 text-ivory-600">
              Veja seu nome na tela principal e aguarde o início.
            </p>
          </div>
        )}

        {gameState === "QUESTION" && currentQuestion && (
          <div className="space-y-4">
            {/* O texto da pergunta aparece só na tela do apresentador */}
            
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options.map((opt, idx) => (
                <button
                  key={opt.id}
                  onClick={() => handleAnswer(opt.id)}
                  className={`rounded-2xl p-5 text-left text-lg font-extrabold shadow-lg transition active:scale-95 ${
                    BUTTON_STYLES[idx % BUTTON_STYLES.length]
                  }`}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>
        )}

        {gameState === "ANSWERED" && (
          <div className="text-center">
            {!answerResult ? (
              <p className="text-lg font-semibold text-ivory-700">
                Calculando pontuação...
              </p>
            ) : answerResult.isCorrect ? (
              <div className="space-y-2">
                <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-700" />
                <h2 className="text-3xl font-black text-emerald-700">Acertou!</h2>
                <p className="font-mono text-2xl font-bold text-ivory-900">
                  +{answerResult.pointsEarned} pontos
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <XCircle className="mx-auto h-16 w-16 text-rose-600" />
                <h2 className="text-3xl font-black text-rose-600">Resposta incorreta</h2>
                <p className="text-ivory-600">0 pontos nesta rodada</p>
              </div>
            )}

            {answerResult?.correctOption && (
              <div className="mt-6">
                <p className="mb-2 text-xs font-semibold uppercase text-ivory-600">
                  Resposta correta
                </p>
                <div
                  className={`rounded-2xl p-5 text-lg font-extrabold shadow-lg ${
                    BUTTON_STYLES[answerResult.correctOption.order % BUTTON_STYLES.length]
                  }`}
                >
                  {answerResult.correctOption.text}
                </div>
              </div>
            )}
          </div>
        )}

        {(gameState === "LEADERBOARD" || gameState === "FINISHED") && (
          <div className="text-center">
            <Trophy className="mx-auto mb-3 h-14 w-14 text-gold-600" />
            <h2 className="text-2xl font-extrabold">
              {gameState === "FINISHED" ? "Fim de Jogo!" : "Fim da Rodada!"}
            </h2>
            {myRank && (
              <div className="mt-4 rounded-2xl border border-ivory-200 bg-white p-6">
                <Avatar id={avatar} size={96} className="mx-auto mb-3 border-4 border-gold-300" />
                <p className="text-sm text-ivory-600">Sua colocação atual</p>
                <p className="mt-1 text-4xl font-black text-gold-600">
                  {myRank.position}º lugar
                </p>
                <p className="mt-2 font-mono text-lg font-bold text-gold-700">
                  {myRank.score} pontos acumulados
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <footer className="flex justify-center opacity-80">
        <BrandLogo size="sm" />
      </footer>
    </div>
  );
}

export default function JogarPage() {
  return (
    <Suspense fallback={<div className="min-h-screen p-6 text-ivory-700">Carregando sala...</div>}>
      <JogadorContent />
    </Suspense>
  );
}