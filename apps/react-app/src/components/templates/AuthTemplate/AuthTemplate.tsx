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
      <BrandMark className="pointer-events-none absolute -top-8 left-[7%] hidden w-[420px] text-decor lg:block" />
      <BrandMark className="pointer-events-none absolute -right-0 -bottom-32 hidden w-[420px] text-decor lg:block" />

      <main className="relative z-10 grid w-full max-w-sm overflow-hidden rounded-4xl bg-surface md:max-w-[1000px] md:grid-cols-[minmax(0,410px)_1fr] md:gap-16 md:p-14 lg:px-20">
        <AuthBanner {...banner} />
        <section className="flex flex-col justify-center p-6 md:p-0">{children}</section>
      </main>
    </div>
  )
}
