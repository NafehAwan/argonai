import logoUrl from "@/assets/zalif-logo.png";

export function Logo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="Zalif AI"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 drop-shadow-[0_6px_24px_rgba(0,229,255,0.55)] ${className}`}
      loading="lazy"
    />
  );
}
