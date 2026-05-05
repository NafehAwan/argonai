import logoUrl from "@/assets/zalif-logo.png";

export function Logo({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <img
      src={logoUrl}
      alt="Zalif AI"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`shrink-0 ${className}`}
      loading="lazy"
    />
  );
}
