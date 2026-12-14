import type { Location } from 'react-router'

/** `state` de um link para o login que deve trazer a pessoa de volta à tela atual. */
export const loginState = ({ pathname, search }: Pick<Location, 'pathname' | 'search'>) => ({ from: `${pathname}${search}` })

/** Lê o caminho de volta guardado no `state`; só aceita caminhos da própria aplicação. */
export function returnPath(state: unknown): string | undefined {
  const from = (state as { from?: unknown } | null)?.from
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : undefined
}
