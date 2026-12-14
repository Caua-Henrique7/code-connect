import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import MockAdapter from 'axios-mock-adapter'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from '../services/http'
import { AppRoutes } from './AppRoutes'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

describe('AppRoutes', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
    mock.onGet('/posts').reply(200, { data: [], meta: { page: 1, limit: 12, total: 0, totalPages: 0 } })
  })
  afterEach(() => mock.restore())

  it.each(['/', '/rota-inexistente'])('redireciona %s para o feed', async (path) => {
    renderAt(path)
    expect(screen.getByRole('heading', { name: 'Feed' })).toBeInTheDocument()
    expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
  })

  it('vai do feed ao sobre mantendo o menu', async () => {
    renderAt('/feed')
    await userEvent.click(screen.getByRole('link', { name: 'Sobre nós' }))
    expect(screen.getByRole('heading', { name: 'Sobre nós' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('manda para o login quem tenta publicar sem estar logado', () => {
    renderAt('/publicar')
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('navega do login para o cadastro e volta', async () => {
    renderAt('/login')
    await userEvent.click(screen.getByRole('link', { name: 'Crie seu cadastro!' }))
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Faça seu login!' }))
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('manda para o login quem abre o perfil sem estar logado', async () => {
    renderAt('/perfil')
    expect(await screen.findByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })
})
