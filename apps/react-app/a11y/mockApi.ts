import type { Page } from '@playwright/test'

const user = { id: '1', name: 'Maria Silva', email: 'maria@exemplo.com', createdAt: '2026-12-12T13:00:00.000Z' }
const session = { accessToken: 'token-a11y', tokenType: 'Bearer', expiresIn: 3600 }

/**
 * Responde às chamadas para `/api` com sucesso, para auditar os estados da tela sem depender da API rodando.
 */
export async function mockAuthApi(page: Page) {
  await page.route('**/api/users', (route) => route.fulfill({ status: 201, json: user }))
  await page.route('**/api/sessions', (route) => route.fulfill({ status: 200, json: session }))
  await page.route('**/api/users/me', (route) => route.fulfill({ status: 200, json: user }))
}
