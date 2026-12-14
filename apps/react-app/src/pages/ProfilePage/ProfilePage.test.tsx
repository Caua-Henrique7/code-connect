import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, authService } from '../../services/auth'
import { ProfilePage } from './ProfilePage'

const ana = { id: '1', name: 'Ana Souza', email: 'ana@email.com', createdAt: '2026-12-12T13:00:00.000Z' }

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/perfil']}>
      <Routes>
        <Route path="/perfil" element={<ProfilePage />} />
        <Route path="/login" element={<h1>Tela de login</h1>} />
      </Routes>
    </MemoryRouter>,
  )

describe('ProfilePage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('anuncia o carregamento e depois mostra os dados de /users/me', async () => {
    const me = vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(ana)
    renderPage()
    expect(screen.getByRole('status')).toHaveTextContent('Carregando seus dados…')

    const heading = await screen.findByRole('heading', { level: 1, name: 'Olá, Ana!' })
    // O foco é movido num efeito, que pode rodar depois de o título já estar na tela.
    await waitFor(() => expect(heading).toHaveFocus())
    expect(screen.getByText('ana@email.com')).toBeInTheDocument()
    expect(screen.getByText('12 de dezembro de 2026')).toBeInTheDocument()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(me).toHaveBeenCalled()
  })

  it('volta para o login quando não há sessão', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(new Error('Faça login para continuar.'))
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument()
  })

  it('volta para o login quando a API recusa o token', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockRejectedValue(new ApiError('Token de acesso inválido ou expirado.', 401))
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Tela de login' })).toBeInTheDocument()
  })

  it('mostra o erro e permite tentar de novo quando a API falha', async () => {
    const me = vi
      .spyOn(authService, 'getCurrentUser')
      .mockRejectedValueOnce(new ApiError('Não foi possível falar com o servidor. Tente novamente.', 0))
      .mockResolvedValueOnce(ana)
    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível falar com o servidor.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('heading', { name: 'Olá, Ana!' })).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(me).toHaveBeenCalledTimes(2)
  })

  it('sai da conta e volta para o login', async () => {
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(ana)
    const logout = vi.spyOn(authService, 'logout')
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Sair' }))
    expect(logout).toHaveBeenCalledOnce()
    expect(screen.getByRole('heading', { name: 'Tela de login' })).toBeInTheDocument()
  })
})
