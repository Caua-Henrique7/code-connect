import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

type HeadingLevel = 1 | 2 | 3

const sizes: Record<HeadingLevel, string> = {
  1: 'text-2xl leading-normal md:text-3xl',
  2: 'text-2xl md:text-3xl',
  3: 'text-xl',
}

export interface HeadingProps {
  level?: HeadingLevel
  children: ReactNode
  className?: string
}

export function Heading({ level = 1, children, className }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag className={cn('font-semibold text-offwhite', sizes[level], className)}>
      {children}
    </Tag>
  )
}
