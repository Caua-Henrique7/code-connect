import swc from 'unplugin-swc'
import { defineConfig } from 'vitest/config'

/** Banco `code_connect_test`, criado pelo docker compose da raiz. Sobrescreva com `TEST_DATABASE_URL`. */
const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? 'postgres://code_connect:code_connect@localhost:5433/code_connect_test'

// O SWC emite a metadata dos decorators, que a injeção de dependências do Nest precisa.
export default defineConfig({
  plugins: [swc.vite({ module: { type: 'es6' } })],
  test: {
    environment: 'node',
    projects: [
      {
        // Sem banco: o UsersService usa um repositório em memória (src/users/testing).
        extends: true,
        test: { name: 'unit', include: ['src/**/*.spec.ts'] },
      },
      {
        // Contra o Postgres do docker compose (banco code_connect_test): rode `pnpm db:up` antes.
        extends: true,
        test: {
          name: 'e2e',
          include: ['test/**/*.e2e-spec.ts'],
          env: { DATABASE_URL: TEST_DATABASE_URL },
          globalSetup: ['test/support/global-setup.ts'],
          // Os arquivos compartilham o banco e limpam a tabela users: um por vez.
          fileParallelism: false,
        },
      },
    ],
  },
})
