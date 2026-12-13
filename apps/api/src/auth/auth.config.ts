import { Logger } from '@nestjs/common'

const DEV_SECRET = 'code-connect-dev-secret'
const DEFAULT_EXPIRES_IN = 3600

export interface AuthConfig {
  secret: string
  expiresIn: number
}

/** Lê a configuração do JWT do ambiente. Em produção, `JWT_SECRET` é obrigatório. */
export function loadAuthConfig(env: NodeJS.ProcessEnv = process.env): AuthConfig {
  let secret = env.JWT_SECRET
  if (!secret) {
    if (env.NODE_ENV === 'production') throw new Error('JWT_SECRET é obrigatório em produção.')
    if (env.NODE_ENV !== 'test') {
      new Logger('AuthConfig').warn('JWT_SECRET não definido: usando um segredo de desenvolvimento.')
    }
    secret = DEV_SECRET
  }

  const expiresIn = Number(env.JWT_EXPIRES_IN ?? DEFAULT_EXPIRES_IN)
  if (!Number.isInteger(expiresIn) || expiresIn <= 0) {
    throw new Error('JWT_EXPIRES_IN deve ser um número inteiro de segundos.')
  }
  return { secret, expiresIn }
}

export const AUTH_CONFIG = Symbol('AUTH_CONFIG')
