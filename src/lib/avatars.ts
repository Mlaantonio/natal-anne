/** Avatares disponíveis em public/avatars/<id>.webp (384px, ~21 KB cada) */
export const AVATARS = [
  "a", "b", "c", "d", "e", "f", "g", "h", "i",
  "j", "l", "m", "n", "o", "p", "q", "r",
] as const;

export type AvatarId = (typeof AVATARS)[number];

export const DEFAULT_AVATAR: AvatarId = "a";

export function isAvatarId(value: unknown): value is AvatarId {
  return typeof value === "string" && (AVATARS as readonly string[]).includes(value);
}

export function avatarSrc(id: string | null | undefined): string {
  return `/avatars/${isAvatarId(id) ? id : DEFAULT_AVATAR}.webp`;
}

/**
 * Baixa todos os avatares em segundo plano, para que a troca no seletor seja
 * instantânea. Os arquivos são servidos sem otimização, então o cache do
 * navegador é o mesmo usado pelo componente <Avatar>.
 */
export function preloadAvatars() {
  if (typeof window === "undefined") return;
  for (const id of AVATARS) {
    const img = new window.Image();
    img.decoding = "async";
    img.src = avatarSrc(id);
  }
}
