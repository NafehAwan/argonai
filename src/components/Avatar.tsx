import { initialsFrom } from "@/lib/profile";

export function Avatar({
  src,
  name,
  email,
  size = 32,
}: {
  src?: string | null;
  name?: string | null;
  email?: string | null;
  size?: number;
}) {
  const initials = initialsFrom(name, email);
  return (
    <div
      className="grid shrink-0 place-items-center overflow-hidden rounded-full bg-helium text-white shadow-glow"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name || email || "Avatar"} className="h-full w-full object-cover" />
      ) : (
        <span className="font-semibold tracking-tight">{initials}</span>
      )}
    </div>
  );
}
