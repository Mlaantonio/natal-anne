import Image from "next/image";
import { avatarSrc } from "@/lib/avatars";

/**
 * Exibe o avatar do jogador em um círculo.
 * size: número (px) ou medida CSS (ex.: "7rem"). Com medida CSS, informe `sizes` para o next/image.
 */
export function Avatar({
  id,
  size,
  alt = "",
  className = "",
  priority = false,
  sizes,
}: {
  id: string | null | undefined;
  size: number | string;
  alt?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-full bg-ivory-100 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src={avatarSrc(id)}
        alt={alt}
        fill
        sizes={sizes ?? (typeof size === "number" ? `${size}px` : "160px")}
        // Os avatares já são WebP pequenos: servidos direto do CDN, sem esperar o otimizador
        unoptimized
        priority={priority}
        className="object-cover"
      />
    </span>
  );
}
