import { existsSync } from 'node:fs'
import { defineConfig } from 'drizzle-kit'
import { loadDatabaseConfig } from './src/database/database.config'

// O drizzle-kit não lê o .env sozinho; a API o carrega pelo ConfigModule.
if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  dbCredentials: { url: loadDatabaseConfig().url },
  strict: true,
  verbose: true,
})
