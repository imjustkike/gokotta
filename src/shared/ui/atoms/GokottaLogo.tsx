interface GokottaLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  subtitle?: string;
}

/**
 * Container-free Swedish minimalist isotipo inspired by Olle Eksell & Funkis modernism:
 * dual umlaut nodes (¨) above a split-horizon geometric 'o'.
 */
export function GokottaMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Dual umlaut dots: telemetry ink + dawn amber sun */}
      <circle cx="11.5" cy="4.6" r="2.1" fill="var(--text-primary)" />
      <circle cx="20.5" cy="4.6" r="2.1" fill="var(--accent)" />

      {/* Funkis split-horizon geometric 'o' */}
      <path
        d="M8.4 17.6A7.6 7.6 0 0 1 23.6 17.6"
        stroke="var(--text-primary)"
        strokeWidth="3.2"
        strokeLinecap="butt"
      />
      <path
        d="M23.6 21.4A7.6 7.6 0 0 1 8.4 21.4"
        stroke="var(--text-primary)"
        strokeWidth="3.2"
        strokeLinecap="butt"
      />
    </svg>
  );
}

export function GokottaLogo({
  size = 'md',
  showWordmark = true,
  subtitle,
}: GokottaLogoProps) {
  const markSize =
    size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-8 w-8' : 'h-7 w-7';
  const titleSize =
    size === 'sm'
      ? 'text-[17px]'
      : size === 'lg'
        ? 'text-[22px]'
        : 'text-[19px]';

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <GokottaMark className={`${markSize} shrink-0`} />
      {showWordmark && (
        <div className="flex flex-col">
          <span
            className={`${titleSize} font-bold tracking-[-0.04em] leading-none text-[var(--text-primary)]`}
            style={{ fontFamily: '"Bricolage Grotesque", var(--font-display)' }}
          >
            gökotta
          </span>
          {subtitle && (
            <span className="mt-0.5 text-[10px] font-medium tracking-[0.08em] uppercase text-[var(--text-muted)]">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
