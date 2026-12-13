import { Logger } from '@nestjs/common'

/** Postgres do `docker-compose.yml` da raiz (porta 5433 no host). */
export const DEV_DATABASE_URL = 'postgres://code_connect:code_connect@localhost:5433/code_connect'

export interface DatabaseConfig {
  url: string
}

/** Lê a conexão com o Postgres do ambiente. Em produção, `DATABASE_URL` é obrigatório. */
export function loadDatabaseConfig(env: NodeJS.ProcessEnv = process.env): DatabaseConfig {
  const url = env.DATABASE_URL
  if (url) return { url }

  if (env.NODE_ENV === 'production') throw new Error('DATABASE_URL é obrigatório em produção.')
  if (env.NODE_ENV !== 'test') {
    new Logger('DatabaseConfig').warn('DATABASE_URL não definido: usando o Postgres do docker compose.')
  }
  return { url: DEV_DATABASE_URL }
}
