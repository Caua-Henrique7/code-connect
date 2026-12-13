import { expect, type Page } from '@playwright/test'
import { mockAuthApi } from './mockApi'

export interface Scenario {
  name: string
  /** Leva a página até o estado que será auditado. */
  open: (page: Page) => Promise<void>
}

async function submitLogin(page: Page) {
  await page.getByRole('button', { name: 'Login' }).click()
}

async function submitSignup(page: Page) {
  await page.getByRole('button', { name: 'Cadastrar' }).click()
}

export const scenarios: Scenario[] = [
  {
    name: 'login: inicial',
    open: async (page) => {
      await page.goto('/login')
    },
  },
  {
    name: 'login: erros de validação',
    open: async (page) => {
      await page.goto('/login')
      await submitLogin(page)
      await expect(page.getByText('Informe sua senha.')).toBeVisible()
    },
  },
  {
    name: 'login: sucesso',
    open: async (page) => {
      await mockAuthApi(page)
      await page.goto('/login')
      await page.getByLabel('Email ou usuário').fill('usuario123')
      await page.getByLabel('Senha').fill('segredo')
      await submitLogin(page)
      await expect(page.getByRole('status')).toContainText('Login realizado')
    },
  },
  {
    name: 'cadastro: inicial',
    open: async (page) => {
      await page.goto('/cadastro')
    },
  },
  {
    name: 'cadastro: erros de validação',
    open: async (page) => {
      await page.goto('/cadastro')
      await submitSignup(page)
      await expect(page.getByText('Informe seu nome.')).toBeVisible()
    },
  },
  {
    name: 'cadastro: email inválido',
    open: async (page) => {
      await page.goto('/cadastro')
      await page.getByLabel('Email').fill('invalido')
      await submitSignup(page)
      await expect(page.getByText('Informe um email válido.')).toBeVisible()
    },
  },
  {
    name: 'cadastro: sucesso',
    open: async (page) => {
      await mockAuthApi(page)
      await page.goto('/cadastro')
      await page.getByLabel('Nome').fill('Maria Silva')
      await page.getByLabel('Email').fill('maria@exemplo.com')
      await page.getByLabel('Senha').fill('segredo')
      await submitSignup(page)
      await expect(page.getByRole('status')).toContainText('Cadastro realizado')
    },
  },
]
