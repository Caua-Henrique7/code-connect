import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../../lib/cn'

type ButtonVariant = 'primary' | 'ghost'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-petrol hover:brightness-95',
  ghost: 'bg-transparent text-offwhite hover:bg-white/5',
}

export interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
  icon?: ReactNode
}

export function Button({
  variant = 'primary',
  icon,
  type = 'button',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-lg font-semibold transition',
        'outline-none focus-visible:ring-2 focus-visible:ring-offwhite disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
      {icon}
    </button>
  )
}
