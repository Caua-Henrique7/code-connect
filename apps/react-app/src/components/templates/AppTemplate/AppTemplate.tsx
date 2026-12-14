import type { ReactNode, Ref } from 'react'

export interface AppTemplateProps {
  menu: ReactNode
  children: ReactNode
  mainRef?: Ref<HTMLElement>
}

/** Layout das telas de conteúdo (feed, post, publicar, sobre): menu ao lado, conteúdo na coluna principal. */
export function AppTemplate({ menu, children, mainRef }: AppTemplateProps) {
  return (
    // O espaço embaixo, em telas menores, é o da barra de menu fixa.
    <div className="mx-auto flex min-h-screen w-full max-w-308 flex-col gap-6 px-4 pt-6 pb-28 lg:flex-row lg:gap-6 lg:py-14">
      {menu}
      <main ref={mainRef} tabIndex={-1} className="min-w-0 flex-1 outline-none">
        {children}
      </main>
    </div>
  )
}
