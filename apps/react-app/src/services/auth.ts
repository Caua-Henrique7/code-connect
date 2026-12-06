export interface LoginCredentials {
  identifier: string
  password: string
  remember: boolean
}

export type AuthProviderId = 'github' | 'google'

export interface AuthUser {
  identifier: string
}

export interface AuthResult {
  user: AuthUser
}

const STUB_DELAY_MS = 600

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Serviço de autenticação.
 *
 * O backend ainda não existe: os métodos abaixo são stubs. Quando a API REST
 * estiver disponível, troque o corpo deles pela chamada real, por exemplo
 * `fetch('/api/sessions', { method: 'POST', body: JSON.stringify(credentials) })`,
 * sem precisar alterar os componentes.
 */
export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResult> {
    await wait(STUB_DELAY_MS)
    return { user: { identifier: credentials.identifier } }
  },

  async loginWithProvider(provider: AuthProviderId): Promise<AuthResult> {
    await wait(STUB_DELAY_MS)
    return { user: { identifier: provider } }
  },
}
