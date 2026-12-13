import type { ReactNode } from 'react'
import { BrandMark } from '../../atoms/BrandMark'
import { AuthBanner, type AuthBannerProps } from '../../organisms/AuthBanner'

export interface AuthTemplateProps {
  banner: AuthBannerProps
  children: ReactNode
}

/** Layout base das telas de autenticação (Login, Cadastro...): banner à esquerda, conteúdo à direita. */
export function AuthTemplate({ banner, children }: AuthTemplateProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-4 py-8 md:px-8">
      <BrandMark className="pointer-events-none absolute -top-8 left-[7%] hidden w-105 text-decor lg:block" />
      <BrandMark className="pointer-events-none absolute -right-0 -bottom-32 hidden w-105 text-decor lg:block" />

      <main className="relative z-10 grid w-full max-w-sm gap-8 overflow-hidden rounded-2xl border border-ink bg-surface px-4 py-8 md:max-w-250 md:grid-cols-[minmax(0,410px)_1fr] md:gap-16 md:rounded-4xl md:p-14 lg:px-20">
        <AuthBanner {...banner} />
        <section className="flex flex-col justify-center">{children}</section>
      </main>
    </div>
  )
}
