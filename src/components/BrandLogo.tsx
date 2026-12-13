import Image from "next/image";

/** Logo "Natal da Anne" (estrela cadente + letreiro dourado), fundo transparente. */
export function BrandMark({
  size,
  className = "",
  priority = false,
}: {
  size: number | string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={`relative inline-block shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <Image
        src="/brand/logo-natal-da-anne.png"
        alt="Natal da Anne"
        fill
        sizes={typeof size === "number" ? `${size * 2}px` : "320px"}
        priority={priority}
        className="object-contain drop-shadow-[0_2px_6px_rgba(134,94,30,0.25)]"
      />
    </span>
  );
}

/** Logo completo: letreiro "Natal da Anne" + "Quiz de Natal". */
export function BrandLogo({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const s = {
    sm: { mark: 52, sub: "text-[10px]", stacked: false },
    md: { mark: 84, sub: "text-xs", stacked: false },
    lg: { mark: 176, sub: "text-sm", stacked: true },
  }[size];

  return (
    <span
      className={`inline-flex items-center ${s.stacked ? "flex-col gap-1" : "gap-2"} ${className}`}
    >
      <BrandMark size={s.mark} priority />
      <span
        className={`font-bold uppercase tracking-[0.3em] text-gold-700 ${s.sub} ${
          s.stacked ? "" : "border-l border-gold-300 pl-3"
        }`}
      >
        Quiz de Natal
      </span>
    </span>
  );
}
