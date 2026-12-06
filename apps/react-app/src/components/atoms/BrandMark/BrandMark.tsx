export interface BrandMarkProps {
  className?: string
}

/** Forma do logo (dois elos) usada como decoração de fundo. */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 120 150"
      fill="none"
      stroke="currentColor"
      strokeWidth={12}
      className={className}
      data-testid="brand-mark"
    >
      <rect x="8" y="44" width="56" height="98" rx="28" />
      <rect x="56" y="8" width="56" height="98" rx="28" />
    </svg>
  )
}
