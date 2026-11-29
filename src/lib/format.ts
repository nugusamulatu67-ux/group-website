export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

export function formatRegistration(value: string) {
  return value.startsWith("RU ") ? value : `RU ${value}`;
}

export function normalizeRegistration(value: string) {
  return value.trim().toUpperCase().replace(/^RU\s*/, "").replace(/\s+/g, "");
}

export function formatDate(value: string | null | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!value) return "No deadline";
  return new Intl.DateTimeFormat("en", options ?? { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value.length === 10 ? `${value}T12:00:00` : value}`));
}

export function relativeDate(value: string) {
  const days = Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(value.slice(0, 10), { month: "short", day: "numeric" });
}

export function yearLabel(year: number) {
  const suffix = year === 1 ? "st" : year === 2 ? "nd" : year === 3 ? "rd" : "th";
  return `${year}${suffix} year`;
}

export const projectStatuses = [
  { value: "planning", label: "Planning", color: "slate" },
  { value: "in_progress", label: "In progress", color: "orange" },
  { value: "review", label: "In review", color: "purple" },
  { value: "completed", label: "Completed", color: "green" },
] as const;

export type ProjectStatus = (typeof projectStatuses)[number]["value"];
