import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

type TextVariant = 'lead' | 'paragraph' | 'body' | 'caption'

const variants: Record<TextVariant, string> = {
  lead: 'text-xl leading-normal text-offwhite',
  paragraph: 'text-lg text-offwhite',
  body: 'text-base text-offwhite',
  caption: 'text-sm text-muted',
}

export interface TextProps {
  variant?: TextVariant
  children: ReactNode
  className?: string
}

export function Text({ variant = 'body', children, className }: TextProps) {
  return <p className={cn(variants[variant], className)}>{children}</p>
}
