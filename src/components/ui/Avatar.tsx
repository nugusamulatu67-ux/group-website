import { initials } from "@/lib/format";

const colors = ["", "avatar-orange", "avatar-blue", "avatar-purple", "avatar-rose"];

export function Avatar({ name, size = "md", className = "" }: { name: string; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const hash = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return <span className={`avatar avatar-${size} ${colors[hash % colors.length]} ${className}`} aria-hidden="true">{initials(name)}</span>;
}
