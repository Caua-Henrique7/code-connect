import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../../lib/cn'

type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'dark'

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-petrol hover:brightness-95 focus-visible:ring-offwhite',
  ghost: 'bg-transparent text-offwhite hover:bg-white/5 focus-visible:ring-offwhite',
  outline: 'border border-accent bg-transparent text-accent hover:bg-accent/10 focus-visible:ring-offwhite',
  // Para fundos claros (`bg-field`), onde o verde e o offwhite não têm contraste suficiente.
  dark: 'bg-surface text-offwhite hover:bg-ink focus-visible:ring-surface focus-visible:ring-offset-2 focus-visible:ring-offset-field',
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
        'outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-60',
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
