import { expect, type Page } from '@playwright/test'
import { mockAuthApi, mockPostsApi, mockProfileError, signIn } from './mockApi'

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
    name: 'feed: sem login',
    open: async (page) => {
      await mockPostsApi(page)
      await page.goto('/feed')
      await expect(page.getByRole('article')).toHaveCount(2)
    },
  },
  {
    name: 'feed: logado, com filtro',
    open: async (page) => {
      await mockAuthApi(page)
      await mockPostsApi(page)
      await signIn(page)
      await page.goto('/feed?tags=react')
      await expect(page.getByRole('article')).toHaveCount(2)
    },
  },
  {
    name: 'feed: sem resultados',
    open: async (page) => {
      await mockPostsApi(page)
      await page.goto('/feed?q=nada')
      await expect(page.getByText('Nenhum post encontrado.')).toBeVisible()
    },
  },
  {
    name: 'post: sem login',
    open: async (page) => {
      await mockPostsApi(page)
      await page.goto('/posts/1')
      await expect(page.getByRole('link', { name: 'Entre para comentar' })).toBeVisible()
    },
  },
  {
    name: 'post: logado, com respostas abertas',
    open: async (page) => {
      await mockAuthApi(page)
      await mockPostsApi(page)
      await signIn(page)
      await page.goto('/posts/1')
      await page.getByRole('button', { name: 'Ver respostas' }).click()
      await page.getByRole('button', { name: 'Responder Márcia Alves' }).click()
      await expect(page.getByRole('textbox', { name: 'Resposta para Márcia Alves' })).toBeVisible()
    },
  },
  {
    name: 'publicar: inicial',
    open: async (page) => {
      await mockAuthApi(page)
      await signIn(page)
      await page.goto('/publicar')
      await expect(page.getByRole('heading', { name: 'Novo projeto' })).toBeVisible()
    },
  },
  {
    name: 'publicar: erros de validação',
    open: async (page) => {
      await mockAuthApi(page)
      await signIn(page)
      await page.goto('/publicar')
      await page.getByRole('button', { name: 'Publicar', exact: true }).click()
      await expect(page.getByText('Informe o nome do projeto.')).toBeVisible()
    },
  },
  {
    name: 'sobre',
    open: async (page) => {
      await page.goto('/sobre')
      await expect(page.getByRole('heading', { name: 'Sobre nós' })).toBeVisible()
    },
  },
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
    name: 'login: sucesso (abre o perfil)',
    open: async (page) => {
      await mockAuthApi(page)
      await page.goto('/login')
      await page.getByLabel('Email ou usuário').fill('usuario123')
      await page.getByLabel('Senha').fill('segredo')
      await submitLogin(page)
      await expect(page.getByRole('heading', { name: 'Olá, Maria!' })).toBeVisible()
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
    name: 'cadastro: sucesso (abre o perfil)',
    open: async (page) => {
      await mockAuthApi(page)
      await page.goto('/cadastro')
      await page.getByLabel('Nome').fill('Maria Silva')
      await page.getByLabel('Email').fill('maria@exemplo.com')
      await page.getByLabel('Senha').fill('segredo')
      await submitSignup(page)
      await expect(page.getByRole('heading', { name: 'Olá, Maria!' })).toBeVisible()
    },
  },
  {
    name: 'perfil: dados do usuário',
    open: async (page) => {
      await mockAuthApi(page)
      await signIn(page)
      await page.goto('/perfil')
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible()
    },
  },
  {
    name: 'perfil: erro da API',
    open: async (page) => {
      await mockProfileError(page)
      await signIn(page)
      await page.goto('/perfil')
      await expect(page.getByRole('alert')).toContainText('Não foi possível carregar seus dados.')
    },
  },
]
