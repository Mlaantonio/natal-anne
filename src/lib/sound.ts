"use client";

export type SoundName = "join" | "tick" | "correct" | "wrong" | "podium" | "fundoPergunta" | "win" | "select" | "gong";

const SOUND_FILES: Record<SoundName, string> = {
  join: "/sounds/join.mp3",
  tick: "/sounds/tick.mp3",
  correct: "/sounds/correct.mp3",
  wrong: "/sounds/wrong.mp3",
  podium: "/sounds/podium.mp3",
  fundoPergunta: "/sounds/fundo-pergunta.mp3",
  win: "/sounds/win.mp3",
  select: "/sounds/select.mp3",
  gong: "/sounds/gong.mp3",
};

const MUTE_KEY = "quiz-sound-muted";
const cache = new Map<SoundName, HTMLAudioElement>();
const muteListeners = new Set<() => void>();

function getAudio(name: SoundName): HTMLAudioElement | null {
  if (typeof window === "undefined") return null;
  let audio = cache.get(name);
  if (!audio) {
    audio = new Audio(SOUND_FILES[name]);
    audio.preload = "auto";
    cache.set(name, audio);
  }
  return audio;
}

/** Baixa todos os sons antecipadamente para tocarem sem atraso. */
export function preloadSounds() {
  (Object.keys(SOUND_FILES) as SoundName[]).forEach((name) => getAudio(name)?.load());
}

/**
 * Libera o áudio no navegador (principalmente iOS/Safari).
 * Chame dentro de um clique ou envio de formulário.
 */
export function unlockSounds() {
  (Object.keys(SOUND_FILES) as SoundName[]).forEach((name) => {
    const audio = getAudio(name);
    if (!audio) return;
    audio.muted = true;
    audio
      .play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      })
      .catch(() => {
        audio.muted = false;
      });
  });
}

export function isMuted(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(muted: boolean) {
  localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  if (muted) cache.forEach((audio) => audio.pause());
  muteListeners.forEach((listener) => listener());
}

/** Para usar com useSyncExternalStore: avisa quando o mudo muda. */
export function subscribeMute(listener: () => void) {
  muteListeners.add(listener);
  return () => {
    muteListeners.delete(listener);
  };
}

/** Toca um som do jogo. Falhas (autoplay bloqueado etc.) são ignoradas. */
export function playSound(name: SoundName, volume = 1) {
  if (isMuted()) return;
  const audio = getAudio(name);
  if (!audio) return;
  audio.volume = Math.min(1, Math.max(0, volume));
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

/** Toca um som em loop (música de fundo) até chamar stopSound. */
export function startLoop(name: SoundName, volume = 1) {
  if (isMuted()) return;
  const audio = getAudio(name);
  if (!audio) return;
  audio.loop = true;
  audio.volume = Math.min(1, Math.max(0, volume));
  if (!audio.paused) return;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}

/** Para um som (inclusive os em loop) e volta ao início. */
export function stopSound(name: SoundName) {
  const audio = cache.get(name);
  if (!audio) return;
  audio.pause();
  audio.currentTime = 0;
  audio.loop = false;
}

/** Para todos os sons que estiverem tocando. */
export function stopAllSounds() {
  cache.forEach((_, name) => stopSound(name));
}
