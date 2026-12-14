import type { ReactNode } from 'react'
import { Link, type To } from 'react-router'
import { cn } from '../../../lib/cn'

type TextLinkVariant = 'underline' | 'accent'

const variants: Record<TextLinkVariant, string> = {
  underline: 'gap-2 text-base text-offwhite underline underline-offset-2 hover:text-accent',
  accent: 'gap-3 text-lg text-accent hover:underline',
}

export interface TextLinkProps {
  to: To
  state?: unknown
  variant?: TextLinkVariant
  children: ReactNode
  className?: string
}

export function TextLink({ to, state, variant = 'underline', children, className }: TextLinkProps) {
  return (
    <Link
      to={to}
      state={state}
      className={cn(
        'inline-flex items-center rounded outline-none focus-visible:ring-2 focus-visible:ring-accent',
        variants[variant],
        className,
      )}
    >
      {children}
    </Link>
  )
}
