import { join } from 'node:path'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'
import { Pool } from 'pg'
import * as schema from '../../src/database/schema'

// O Vitest roda com a pasta apps/api como diretório atual.
const MIGRATIONS_FOLDER = join(process.cwd(), 'drizzle')

/** Aplica as migrations no banco de testes. Usado pelo `globalSetup` do projeto e2e do Vitest. */
export async function migrateTestDatabase(url: string): Promise<void> {
  const pool = new Pool({ connectionString: url })
  try {
    await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS_FOLDER })
  } catch (error) {
    throw new Error(`Não foi possível preparar o banco de testes (${url}). Ele está no ar? Rode \`pnpm db:up\`.`, {
      cause: error,
    })
  } finally {
    await pool.end()
  }
}

/**
 * Conexão direta ao banco de testes, para testes que usam o repositório sem subir a API.
 * O projeto e2e do vitest.config.mts aponta `DATABASE_URL` para o banco code_connect_test.
 */
export function connectTestDatabase() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  return { db: drizzle(pool, { schema }), close: () => pool.end() }
}
