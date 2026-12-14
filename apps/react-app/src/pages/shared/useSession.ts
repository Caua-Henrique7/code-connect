import { useSyncExternalStore } from 'react'
import { tokenStore } from '../../services/tokenStore'

const hasToken = () => tokenStore.get() !== null

/** Se há uma sessão aberta; muda sozinho no login, no logout e quando a API recusa o token. */
export function useSession(): boolean {
  return useSyncExternalStore(tokenStore.subscribe, hasToken)
}
