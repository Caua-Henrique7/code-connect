import type { users } from '../database/schema'

/** Linha da tabela `users`: `id`, `name`, `email`, `passwordHash` e `createdAt`. */
export type User = typeof users.$inferSelect
