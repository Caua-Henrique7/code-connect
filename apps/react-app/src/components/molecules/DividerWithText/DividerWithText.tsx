import type { ReactNode } from 'react'

export interface DividerWithTextProps {
  children: ReactNode
}

export function DividerWithText({ children }: DividerWithTextProps) {
  return (
    <div className="flex items-center gap-4 text-offwhite">
      <span aria-hidden="true" className="h-px flex-1 bg-offwhite/70" />
      <span className="text-base">{children}</span>
      <span aria-hidden="true" className="h-px flex-1 bg-offwhite/70" />
    </div>
  )
}
