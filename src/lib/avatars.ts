/** Avatares disponíveis em public/avatars/<id>.webp (384px, ~10 KB cada) */
export const AVATARS = [
  "01", "02", "03", "04", "05", "06", "07", "08", "09",
  "10", "11", "12", "13", "14", "15", "16", "17", "18",
  "19", "20", "21", "22", "23", "24", "25", "26", "27",
  "28", "29", "30", "31", "32", "33", "34", "35", "36",
] as const;

export type AvatarId = (typeof AVATARS)[number];

export const DEFAULT_AVATAR: AvatarId = "01";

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
