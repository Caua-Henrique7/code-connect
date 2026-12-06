export interface SocialButtonProps {
  label: string
  iconSrc: string
  onClick?: () => void
  disabled?: boolean
}

export function SocialButton({ label, iconSrc, onClick, disabled }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex flex-col items-center gap-1 rounded p-1 text-sm text-offwhite outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
    >
      <img src={iconSrc} alt="" className="size-8" />
      {label}
    </button>
  )
}
