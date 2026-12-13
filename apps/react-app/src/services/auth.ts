import { api } from './http'
import { tokenStore } from './tokenStore'

export { ApiError } from './http'
export { TOKEN_KEY } from './tokenStore'

export interface LoginCredentials {
  identifier: string
  password: string
  remember: boolean
}

export interface SignupData {
  name: string
  email: string
  password: string
  remember: boolean
}

export type AuthProviderId = 'github' | 'google'

export interface AuthUser {
  /** Nome exibido para o usuário. */
  identifier: string
}

export interface AuthResult {
  user: AuthUser
}

/** Representação do usuário devolvida pela API (`UserResponseDto`). */
export interface ApiUser {
  id: string
  name: string
  email: string
  createdAt: string
}

interface ApiSession {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
}

const STUB_DELAY_MS = 600

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const toAuthResult = (user: ApiUser): AuthResult => ({ user: { identifier: user.name } })

/**
 * Serviço de autenticação, sobre a API REST (`apps/api`) via o cliente axios de `./http`:
 * `POST /users` (cadastro), `POST /sessions` (login, devolve um JWT) e `GET /users/me` (usuário logado).
 */
export const authService = {
  async login({ identifier, password, remember }: LoginCredentials): Promise<AuthResult> {
    const { data: session } = await api.post<ApiSession>('/sessions', { email: identifier.trim(), password })
    tokenStore.set(session.accessToken, remember)
    return toAuthResult(await authService.getCurrentUser())
  },

  async register({ name, email, password, remember }: SignupData): Promise<AuthResult> {
    await api.post<ApiUser>('/users', { name, email, password })
    // Já autentica quem acabou de se cadastrar.
    return authService.login({ identifier: email, password, remember })
  },

  /** O token vai no header pelo interceptor de `./http`, que também o descarta se a API responder 401. */
  async getCurrentUser(): Promise<ApiUser> {
    if (!tokenStore.get()) throw new Error('Faça login para continuar.')
    const { data } = await api.get<ApiUser>('/users/me')
    return data
  },

  logout() {
    tokenStore.clear()
  },

  /** A API ainda não tem login social: continua como stub. */
  async loginWithProvider(provider: AuthProviderId): Promise<AuthResult> {
    await wait(STUB_DELAY_MS)
    return { user: { identifier: provider } }
  },
}
