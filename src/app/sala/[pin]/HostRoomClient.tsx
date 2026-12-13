"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { QRCodeSVG } from "qrcode.react";
import { pusherClient } from "@/lib/pusher-client";
import {
  Users,
  Play,
  Trophy,
  Clock,
  CheckCircle2,
  ArrowRight,
  Home,
  Volume2,
  VolumeX,
  Star,
} from "lucide-react";
import {
  preloadSounds,
  playSound,
  unlockSounds,
  isMuted,
  setMuted,
  subscribeMute,
  startLoop,
  stopSound,
  stopAllSounds,
} from "@/lib/sound";
import Link from "next/link";
import { Avatar } from "@/components/Avatar";
import { BrandMark } from "@/components/BrandLogo";

type Player = { id: string; nickname: string; avatar: string; score: number };
type Question = {
  id: string;
  text: string;
  order: number;
  timeLimit: number;
  points: number;
  options: { id: string; text: string; order: number }[];
};

const OPTION_COLORS = [
  "bg-rose-600 border-rose-400",
  "bg-blue-600 border-blue-400",
  "bg-amber-500 border-amber-300 text-ivory-950",
  "bg-emerald-600 border-emerald-400",
];

export function HostRoomClient({
  pin,
  quizTitle,
  initialStatus,
  initialPlayers,
  questions,
}: {
  pin: string;
  quizTitle: string;
  initialStatus: string;
  initialPlayers: Player[];
  questions: Question[];
}) {
  const [status, setStatus] = useState(initialStatus);
  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answersCount, setAnswersCount] = useState(0);
  const [leaderboard, setLeaderboard] = useState<Player[]>(initialPlayers);
  const [joinUrl, setJoinUrl] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);
  // Etapa da animação do pódio final (ao recarregar a página já finalizada, pula direto ao fim)
  const [revealStep, setRevealStep] = useState(
    initialStatus === "FINISHED" ? Number.POSITIVE_INFINITY : 0
  );
  const soundOn = !useSyncExternalStore(subscribeMute, isMuted, () => false);

  // Tela de TV: a fonte-base acompanha o tamanho da janela, então todo o layout
  // (que usa rem) cresce ou encolhe na mesma proporção e cabe sem rolagem.
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.fontSize;
    html.style.fontSize = "clamp(8px, min(1.6vh, 0.95vw), 32px)";
    return () => {
      html.style.fontSize = previous;
    };
  }, []);

  // Pré-carrega os sons do jogo e para todos ao sair da sala
  useEffect(() => {
    preloadSounds();
    return () => stopAllSounds();
  }, []);

  function toggleSound() {
    const next = !soundOn;
    setMuted(!next);
    if (next) {
      unlockSounds(); // o clique libera o autoplay do navegador
      playSound("join", 0.5);
    }
  }

  // Monta a URL completa para o QR Code usando o host atual (localhost ou domínio Vercel)
  useEffect(() => {
    setJoinUrl(`${window.location.origin}/jogar?pin=${pin}`);
  }, [pin]);

  // Conecta ao canal Pusher da sala
  useEffect(() => {
    const channel = pusherClient.subscribe(`room-${pin}`);

    // Jogador saiu pelo botão "Sair" do celular
    channel.bind("player-left", (data: { playerId: string }) => {
      setPlayers((prev) => prev.filter((p) => p.id !== data.playerId));
      setLeaderboard((prev) => prev.filter((p) => p.id !== data.playerId));
    });

    channel.bind("player-joined", (data: { player: Player }) => {
      playSound("join", 0.5);
      setPlayers((prev) => {
        if (prev.some((p) => p.id === data.player.id)) return prev;
        return [...prev, data.player];
      });
    });

    channel.bind(
      "question-started",
      (data: { questionNumber: number; question: Question }) => {
        setStatus("IN_PROGRESS");
        setQuestionNumber(data.questionNumber);
        setCurrentQuestion(data.question);
        setTimeLeft(data.question.timeLimit);
        setAnswersCount(0);
      }
    );

    channel.bind("answer-received", (data: { answersCount: number }) => {
      setAnswersCount(data.answersCount);
    });

    channel.bind("round-leaderboard", (data: { leaderboard: Player[] }) => {
      playSound("podium", 0.8);
      setStatus("LEADERBOARD");
      setLeaderboard(data.leaderboard);
    });

    channel.bind("game-finished", (data: { podium: Player[] }) => {
      setStatus("FINISHED");
      setLeaderboard(data.podium);
      // Com 4+ jogadores começa pela lista; senão vai direto às colunas do pódio
      setRevealStep(data.podium.length > 3 ? 0 : 2);
    });

    return () => {
      pusherClient.unsubscribe(`room-${pin}`);
    };
  }, [pin]);

  // ── Animação do pódio final ──────────────────────────────────────────
  // Etapas (L = jogadores do 4º lugar em diante):
  //   0          → tela "Classificação Final" vazia
  //   1..L       → revela a lista de baixo (último) para cima (4º)
  //   L+1        → a lista some
  //   L+2        → coluna do 3º lugar
  //   L+3        → coluna do 2º lugar
  //   L+4        → coluna do 1º lugar (som de vitória)
  //   L+5        → pódio completo com a lista embaixo
  const restCount = Math.max(0, leaderboard.length - 3);
  const FINAL_STEP = restCount + 5;

  useEffect(() => {
    if (status !== "FINISHED" || revealStep >= FINAL_STEP) return;

    const L = restCount;
    const rowDelay = Math.max(250, Math.min(700, 8000 / Math.max(1, L)));
    let delay: number;
    if (revealStep === 0) delay = 1000;
    else if (revealStep < L) delay = rowDelay;
    else if (revealStep === L) delay = 2000; // segura a lista completa
    else if (revealStep === L + 1) delay = 700; // tempo do fade-out
    else if (revealStep === L + 4) delay = 2500; // segura o 1º lugar antes da lista
    else delay = 2200; // entre as colunas

    const timer = setTimeout(() => {
      const next = revealStep + 1;
      if (next >= 1 && next <= L) {
        playSound("select", 0.5);
        // Mantém visível a linha recém-revelada em listas longas
        document
          .getElementById(`final-row-${L - next}`)
          ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      } else if ((next === L + 2 && leaderboard[2]) || (next === L + 3 && leaderboard[1])) {
        playSound("join", 0.7);
      } else if (next === L + 4) {
        playSound("win", 1.0); // Comemoração do campeão
      }
      setRevealStep(next);
    }, delay);

    return () => clearTimeout(timer);
  }, [status, revealStep, restCount, FINAL_STEP, leaderboard]);

  // Música de fundo enquanto o tempo da pergunta corre
  const questionRunning = status === "IN_PROGRESS" && timeLeft > 0;
  useEffect(() => {
    if (!questionRunning || !soundOn) return;
    startLoop("fundoPergunta", 0.3);
    return () => stopSound("fundoPergunta");
  }, [questionRunning, soundOn, questionNumber]);

  // Tic-tac: recomeça a cada segundo nos últimos 6 segundos e para quando o tempo acaba
  const finalSeconds = questionRunning && timeLeft <= 6;
  useEffect(() => {
    if (!finalSeconds || !soundOn) return;
    playSound("tick", 0.4);
    return () => stopSound("tick");
  }, [finalSeconds, soundOn, questionNumber, timeLeft]);

  // Cronômetro regressivo durante a pergunta ativa
  useEffect(() => {
    if (status !== "IN_PROGRESS" || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleShowLeaderboard(); // Exibe o pódio automaticamente ao zerar o tempo
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status, timeLeft]);

  async function handleNextQuestion() {
    unlockSounds();
    setLoadingAction(true);
    await fetch(`/api/rooms/${pin}/state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "NEXT_QUESTION" }),
    });
    setLoadingAction(false);
  }

  async function handleShowLeaderboard() {
    playSound("gong", 0.9); // Fim da pergunta: tempo esgotado ou encerrada antes
    setLoadingAction(true);
    await fetch(`/api/rooms/${pin}/state`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SHOW_LEADERBOARD" }),
    });
    setLoadingAction(false);
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden p-6 text-ivory-900">
      {/* Barra superior */}
      <header className="mx-auto mb-6 flex w-full max-w-[110rem] shrink-0 items-center justify-between gap-4 border-b border-ivory-200 pb-4">
        <div className="flex min-w-0 items-center gap-4">
          <BrandMark size="5rem" priority />
          <div className="min-w-0">
            <span className="text-sm font-semibold uppercase tracking-wider text-gold-700">
              Natal da Anne · Sala ao Vivo
            </span>
            <h1 className="text-gold truncate text-3xl font-black">{quizTitle}</h1>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4">
          <button
            onClick={toggleSound}
            title={soundOn ? "Silenciar sons" : "Ativar sons"}
            aria-label={soundOn ? "Silenciar sons" : "Ativar sons"}
            className="rounded-xl border border-ivory-300 bg-white p-3 text-ivory-700 transition hover:bg-ivory-200 hover:text-ivory-900"
          >
            {soundOn ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <div className="rounded-xl border border-ivory-300 bg-white px-4 py-2 text-right">
            <span className="block text-[10px] uppercase text-ivory-600">PIN da Sala</span>
            <span className="font-mono text-2xl font-black tracking-widest text-emerald-700">
              {pin}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[110rem] flex-1 flex-col">
        {/* FASE 1: LOBBY COM QR CODE */}
        {status === "WAITING" && (
          <div className="grid min-h-0 flex-1 grid-cols-2 gap-6">
            <div className="flex min-h-0 flex-col items-center justify-center rounded-2xl border border-ivory-200 bg-white p-6 text-center">
              <p className="mb-4 shrink-0 text-lg font-medium text-ivory-700">
                Aponte a câmera do celular para entrar na partida:
              </p>

              <div className="aspect-square min-h-0 max-w-full flex-1 rounded-2xl bg-white p-[3%] shadow-xl">
                {joinUrl && (
                  <QRCodeSVG value={joinUrl} size={512} className="h-full w-full" />
                )}
              </div>

              <p className="mt-4 shrink-0 break-all font-mono text-sm text-ivory-600">{joinUrl}</p>
            </div>

            <div className="flex min-h-0 flex-col rounded-2xl border border-ivory-200 bg-white p-6">
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="mb-6 flex shrink-0 items-center justify-between">
                  <h2 className="flex items-center gap-2 text-2xl font-bold">
                    <Users className="h-6 w-6 text-gold-700" />
                    Jogadores Conectados
                  </h2>
                  <span className="rounded-full bg-gold-100 px-3 py-1 text-sm font-bold text-gold-700">
                    {players.length}
                  </span>
                </div>

                {players.length === 0 ? (
                  <p className="py-12 text-center text-ivory-600">
                    Aguardando participantes escanearem o QR Code...
                  </p>
                ) : (
                  <div className="flex min-h-0 flex-1 flex-wrap content-start gap-3 overflow-y-auto">
                    {players.map((p) => (
                      <span
                        key={p.id}
                        className="flex items-center gap-2 rounded-full border border-ivory-300 bg-ivory-100 py-1 pl-1 pr-4 text-lg font-semibold text-ivory-900"
                      >
                        <Avatar id={p.avatar} size="2.75rem" sizes="64px" />
                        {p.nickname}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={handleNextQuestion}
                disabled={players.length === 0 || loadingAction}
                className="mt-6 flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 py-4 text-lg font-extrabold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Play className="h-5 w-5" />
                Iniciar 1ª Pergunta ({questions.length} rodadas)
              </button>
            </div>
          </div>
        )}

        {/* FASE 2: PERGUNTA ATIVA */}
        {status === "IN_PROGRESS" && currentQuestion && (
          <div className="flex min-h-0 flex-1 flex-col gap-5">
            <div className="flex shrink-0 items-center justify-between rounded-2xl border border-ivory-200 bg-white px-6 py-4">
              <span className="text-lg font-semibold text-ivory-600">
                Pergunta {questionNumber} de {questions.length}
              </span>

              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-gold-600" />
                <span className="font-mono text-4xl font-black text-gold-600">
                  {timeLeft}s
                </span>
              </div>

              <div className="flex items-center gap-2 text-lg font-semibold text-emerald-700">
                <CheckCircle2 className="h-6 w-6" />
                {answersCount} / {players.length} responderam
              </div>
            </div>

            <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-ivory-200 bg-white px-10 py-6 text-center">
              <h2 className="break-words text-6xl font-extrabold leading-tight">
                {currentQuestion.text}
              </h2>
            </div>

            <div className="grid shrink-0 grid-cols-2 gap-4">
              {currentQuestion.options.map((opt, idx) => (
                <div
                  key={opt.id}
                  className={`rounded-xl border-2 px-6 py-5 text-3xl font-bold shadow-lg ${
                    OPTION_COLORS[idx % OPTION_COLORS.length]
                  }`}
                >
                  {opt.text}
                </div>
              ))}
            </div>

            <div className="flex shrink-0 justify-end">
              <button
                onClick={handleShowLeaderboard}
                disabled={loadingAction}
                className="flex items-center gap-2 rounded-xl bg-gold-shine px-6 py-3 font-bold text-white transition hover:brightness-110"
              >
                Encerrar antes do Tempo
                <ArrowRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {/* FASE 3 & 4: PÓDIO PARCIAL DA RODADA OU FINAL */}
        {(status === "LEADERBOARD" || status === "FINISHED") && (() => {
          const isFinal = status === "FINISHED";
          const rest = leaderboard.slice(3);
          const L = rest.length;
          const listPhase = isFinal && revealStep <= L + 1;
          const show = (step: number) => !isFinal || revealStep >= step;

          // Parte 1 do pódio final: lista revelada do último até o 4º lugar
          if (listPhase) {
            const revealedRows = Math.min(revealStep, L);
            return (
              <div
                className={`mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col rounded-2xl border border-ivory-200 bg-white p-6 text-center transition-opacity duration-700 ${
                  revealStep === L + 1 ? "opacity-0" : "opacity-100"
                }`}
              >
                <Trophy className="mx-auto mb-2 h-12 w-12 shrink-0 text-gold-600" />
                <h2 className="text-gold shrink-0 text-4xl font-black uppercase">Classificação Final</h2>

                <div className="mt-6 min-h-0 flex-1 divide-y divide-ivory-200 overflow-y-auto rounded-xl border border-ivory-200 bg-ivory-100/70 text-left">
                  {rest.map((p, i) => (
                    <RankRow
                      key={p.id}
                      id={`final-row-${i}`}
                      player={p}
                      position={i + 4}
                      visible={i >= L - revealedRows}
                      large
                    />
                  ))}
                </div>
              </div>
            );
          }

          // Parte 2: colunas 3º → 2º → 1º e, por fim, a lista embaixo
          const listBelow = show(L + 5);
          return (
            <div className="mx-auto flex min-h-0 w-full max-w-5xl flex-1 flex-col rounded-2xl border border-ivory-200 bg-white p-6 text-center">
              <h2 className="text-gold shrink-0 text-4xl font-black uppercase">
                {isFinal ? "PÓDIO FINAL" : `Classificação da Rodada ${questionNumber}`}
              </h2>
              <p className="mt-1 shrink-0 text-sm text-ivory-600">
                .
              </p>

              {/* Top 3 Visual */}
              <div className="mt-4 grid shrink-0 grid-cols-3 items-end gap-4">
                <PodiumColumn player={leaderboard[1]} place={2} visible={show(L + 3)} />
                <PodiumColumn player={leaderboard[0]} place={1} visible={show(L + 4)} />
                <PodiumColumn player={leaderboard[2]} place={3} visible={show(L + 2)} />
              </div>

              {/* Demais colocados */}
              {L > 0 && (
                <div
                  className={`mt-4 grid min-h-0 flex-1 auto-rows-min grid-cols-2 gap-x-6 overflow-y-auto rounded-xl border border-ivory-200 bg-ivory-100/70 text-left transition-all duration-700 ${
                    listBelow ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
                  }`}
                >
                  {rest.map((p, i) => (
                    <RankRow key={p.id} player={p} position={i + 4} visible />
                  ))}
                </div>
              )}

              <div
                className={`mt-4 shrink-0 transition-opacity duration-700 ${
                  listBelow ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {status === "LEADERBOARD" ? (
                  <button
                    onClick={handleNextQuestion}
                    disabled={loadingAction}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-8 py-4 text-lg font-extrabold text-white transition hover:bg-emerald-500"
                  >
                    {questionNumber >= questions.length
                      ? "Finalizar e Exibir Pódio Geral"
                      : "Próxima Pergunta"}
                    <ArrowRight className="h-5 w-5" />
                  </button>
                ) : (
                  <Link
                    href="/"
                    onClick={stopAllSounds}
                    className="inline-flex items-center gap-2 rounded-xl bg-gold-shine px-8 py-4 font-bold text-white transition hover:brightness-110"
                  >
                    <Home className="h-5 w-5" />
                    Voltar à Página Inicial
                  </Link>
                )}
              </div>
            </div>
          );
        })()}
      </main>
    </div>
  );
}

const PODIUM_STYLES = {
  1: {
    title: "Estrela de Ouro",
    box: "border-2 border-gold-400 bg-gradient-to-b from-gold-100 to-white pt-6 shadow-[0_0_40px_rgba(216,171,69,0.35)]",
    avatar: "7rem",
    ring: "border-gold-400",
    star: "h-[4rem] w-[4rem] fill-gold-400 text-gold-600",
    titleClass: "text-gold text-4xl",
    label: "text-2xl text-gold-700",
    name: "text-2xl font-extrabold",
    score: "text-lg font-bold text-gold-700",
  },
  2: {
    title: "Estrela de Prata",
    box: "border border-zinc-300 bg-gradient-to-b from-zinc-100 to-white pt-5",
    avatar: "5.5rem",
    ring: "border-zinc-300",
    star: "h-[3rem] w-[3rem] fill-zinc-300 text-zinc-500",
    titleClass: "text-2xl text-zinc-500",
    label: "text-xl text-zinc-600",
    name: "text-xl font-bold",
    score: "text-base font-bold text-zinc-600",
  },
  3: {
    title: "Estrela de Bronze",
    box: "border border-orange-300/70 bg-gradient-to-b from-orange-50 to-white pt-4",
    avatar: "4.5rem",
    ring: "border-orange-400",
    star: "h-[2.75rem] w-[2.75rem] fill-orange-300 text-orange-700",
    titleClass: "text-2xl text-orange-700",
    label: "text-xl text-orange-700",
    name: "text-xl font-bold",
    score: "text-base font-bold text-orange-700",
  },
} as const;

/** Coluna do pódio (1º, 2º ou 3º), que sobe ao aparecer. */
function PodiumColumn({
  player,
  place,
  visible,
}: {
  player: Player | undefined;
  place: 1 | 2 | 3;
  visible: boolean;
}) {
  const st = PODIUM_STYLES[place];
  return (
    <div
      className={`flex flex-col items-center rounded-t-xl px-4 pb-3 transition-all duration-700 ease-out ${st.box} ${
        visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-16 scale-95 opacity-0"
      }`}
    >
      {player && (
        <Avatar
          id={player.avatar}
          size={st.avatar}
          sizes="256px"
          alt={player.nickname}
          className={`mb-2 border-4 ${st.ring}`}
        />
      )}
      <p className={`w-full truncate text-ivory-900 ${st.name}`}>{player?.nickname || "—"}</p>
      <p className={`font-mono ${st.score}`}>{player ? `${player.score} pts` : ""}</p>

      {/* Título da colocação: estrela de ouro, prata ou bronze */}
      <div className="mt-2 flex w-full flex-col items-center border-t border-gold-200 pt-2">
        <Star className={st.star} strokeWidth={1.5} />
        <span className={`mt-1 font-black uppercase leading-none ${st.titleClass}`}>
          {st.title}
        </span>
        <span className={`mt-1 font-black ${st.label}`}>{place}º lugar</span>
      </div>
    </div>
  );
}

/** Linha da classificação (4º lugar em diante). */
function RankRow({
  id,
  player,
  position,
  visible,
  large = false,
}: {
  id?: string;
  player: Player;
  position: number;
  visible: boolean;
  large?: boolean;
}) {
  return (
    <div
      id={id}
      className={`flex items-center justify-between px-4 transition-all duration-500 ${
        large ? "py-3 text-2xl" : "border-b border-ivory-200 py-2 text-lg"
      } ${visible ? "translate-x-0 opacity-100" : "-translate-x-6 opacity-0"}`}
    >
      <span className="flex items-center gap-3">
        <strong className="w-10 text-ivory-600">{position}º</strong>
        <Avatar id={player.avatar} size={large ? "3.5rem" : "2.5rem"} sizes="96px" />
        {player.nickname}
      </span>
      <span className="font-mono font-bold text-gold-700">{player.score} pts</span>
    </div>
  );
}
