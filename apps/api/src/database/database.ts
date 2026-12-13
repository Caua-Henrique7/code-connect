import type { NodePgDatabase } from 'drizzle-orm/node-postgres'
import type * as schema from './schema'

/** Client do Drizzle, injetado com `@Inject(DATABASE)`. */
export type Database = NodePgDatabase<typeof schema>

export const DATABASE = Symbol('DATABASE')
export const DATABASE_POOL = Symbol('DATABASE_POOL')

/** Código do Postgres para violação de restrição `unique`. */
const UNIQUE_VIOLATION = '23505'

/** O Drizzle embrulha o erro do `pg` em `DrizzleQueryError`, com o original em `cause`. */
export function isUniqueViolation(error: unknown): boolean {
  const code = (value: unknown) => (value as { code?: unknown } | undefined)?.code
  return code(error) === UNIQUE_VIOLATION || code((error as { cause?: unknown } | undefined)?.cause) === UNIQUE_VIOLATION
}
