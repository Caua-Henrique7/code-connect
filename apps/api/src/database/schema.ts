import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

/**
 * Schema do banco. Depois de alterá-lo, gere a migration com `pnpm api db:generate`
 * e aplique com `pnpm db:migrate`.
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
