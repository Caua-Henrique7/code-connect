import { defineConfig, devices } from '@playwright/test'

const PORT = 4317
const baseURL = `http://localhost:${PORT}`

/** Testes de acessibilidade (WCAG 2.2 AA) em navegador real. */
export default defineConfig({
  testDir: './a11y',
  // Sufixo próprio para o Vitest (`*.test` / `*.spec`) não coletar estes arquivos.
  testMatch: '**/*.a11y.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // 320px é a largura de referência do critério 1.4.10 (Reflow).
    { name: 'mobile-320', use: { ...devices['Desktop Chrome'], viewport: { width: 320, height: 640 } } },
  ],
  webServer: {
    command: `pnpm exec vite --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
})
