import type { ReactNode } from 'react'
import { BrandMark } from '../../atoms/BrandMark'

export interface ProfileTemplateProps {
  children: ReactNode
}

/** Layout das telas da pessoa logada: o mesmo fundo das telas de autenticação, com um cartão central. */
export function ProfileTemplate({ children }: ProfileTemplateProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-8 md:px-8">
      <BrandMark className="pointer-events-none absolute -top-8 left-[7%] hidden w-105 text-decor lg:block" />
      <BrandMark className="pointer-events-none absolute -right-0 -bottom-32 hidden w-105 text-decor lg:block" />

      <main className="relative z-10 flex w-full max-w-xl flex-col gap-8 rounded-2xl border border-ink bg-surface px-4 py-8 md:rounded-4xl md:p-14">
        {children}
      </main>
    </div>
  )
}
