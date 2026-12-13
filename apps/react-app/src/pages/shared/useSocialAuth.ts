import { useState } from 'react'
import { authService, type AuthProviderId, type AuthUser } from '../../services/auth'

/** Estado e ação do login social, compartilhados entre as páginas de autenticação. */
export function useSocialAuth(onSuccess: (user: AuthUser) => void) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const select = async (provider: AuthProviderId) => {
    setError(null)
    setPending(true)
    try {
      const { user } = await authService.loginWithProvider(provider)
      onSuccess(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar com essa conta.')
    } finally {
      setPending(false)
    }
  }

  return { pending, error, select, clearError: () => setError(null) }
}
