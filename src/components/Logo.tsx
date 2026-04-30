import logoUrl from "@/assets/argonai-logo.png";

export function Logo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="ArgonAI"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 drop-shadow-[0_6px_18px_rgba(168,85,247,0.45)] ${className}`}
      loading="lazy"
    />
  );
}
