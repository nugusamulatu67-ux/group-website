export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="brand" aria-label="Campus Collective">
      <svg className="brand-mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="currentColor" />
        <path d="M20 8v24M8 20h24M11.5 11.5l17 17M28.5 11.5l-17 17" stroke="var(--sage)" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="20" r="4.2" fill="var(--orange)" />
      </svg>
      {!compact && <span className="brand-name">Campus<span>Collective</span></span>}
    </span>
  );
}
