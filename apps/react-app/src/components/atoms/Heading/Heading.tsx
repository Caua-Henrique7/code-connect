import type { ReactNode, Ref } from 'react'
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
  id?: string
  /** Use -1 para poder mover o foco até o título por código (ex.: ao abrir uma página). */
  tabIndex?: number
  ref?: Ref<HTMLHeadingElement>
}

export function Heading({ level = 1, children, className, id, tabIndex, ref }: HeadingProps) {
  const Tag = `h${level}` as const
  return (
    <Tag ref={ref} id={id} tabIndex={tabIndex} className={cn('font-semibold text-offwhite', sizes[level], className)}>
      {children}
    </Tag>
  )
}
