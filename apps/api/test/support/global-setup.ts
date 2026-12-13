import type { TestProject } from 'vitest/node'
import { migrateTestDatabase } from './database'

// Roda uma vez antes dos testes e2e: deixa o schema do banco de testes em dia com as migrations.
// O globalSetup roda fora dos workers, sem o `env` do projeto: a URL vem da config.
export default async function setup(project: TestProject): Promise<void> {
  const url = project.config.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL não definido no projeto e2e do vitest.config.mts.')
  await migrateTestDatabase(url)
}
