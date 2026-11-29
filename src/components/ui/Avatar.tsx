import { initials } from "@/lib/format";

const colors = ["", "avatar-orange", "avatar-blue", "avatar-purple", "avatar-rose"];

export function Avatar({ name, src, size = "md", className = "" }: { name: string; src?: string | null; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const hash = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  const classes = `avatar avatar-${size} ${colors[hash % colors.length]} ${className}`;
  if (src) return <img className={`${classes} avatar-image`} src={src} alt={name} loading="lazy" decoding="async" />;
  return <span className={classes} aria-hidden="true">{initials(name)}</span>;
}
