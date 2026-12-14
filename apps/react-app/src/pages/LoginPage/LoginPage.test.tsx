import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authService } from '../../services/auth'
import { LoginPage } from './LoginPage'

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/perfil" element={<h1>Página de perfil</h1>} />
      </Routes>
    </MemoryRouter>,
  )

describe('LoginPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renderiza título, banner, formulário, logins sociais e link de cadastro', () => {
    renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
    expect(screen.getByText('Boas-vindas! Faça seu login.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Mulher sorrindo/ })).toHaveAttribute('src', '/IMG_1%20-%20Mobile.png')
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute('href', '/cadastro')
  })

  it('envia as credenciais para o serviço de auth e abre o perfil', async () => {
    const login = vi.spyOn(authService, 'login').mockResolvedValue({ user: { identifier: 'usuario123' } })
    renderPage()
    await userEvent.type(screen.getByLabelText('Email ou usuário'), 'usuario123')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(login).toHaveBeenCalledWith({ identifier: 'usuario123', password: 'segredo', remember: false })
    expect(await screen.findByRole('heading', { name: 'Página de perfil' })).toBeInTheDocument()
  })

  it('aciona o login social com o provedor escolhido', async () => {
    const social = vi.spyOn(authService, 'loginWithProvider').mockResolvedValue({ user: { identifier: 'github' } })
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    expect(social).toHaveBeenCalledWith('github')
  })

  it('mostra erro quando o login social falha e reabilita os botões', async () => {
    vi.spyOn(authService, 'loginWithProvider').mockRejectedValue(new Error('Provedor indisponível.'))
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Provedor indisponível.')
    expect(screen.getByRole('button', { name: 'Github' })).toBeEnabled()
  })

  it('desabilita os botões sociais durante o login', async () => {
    let resolve!: () => void
    vi.spyOn(authService, 'loginWithProvider').mockImplementation(
      () => new Promise((r) => (resolve = () => r({ user: { identifier: 'github' } }))),
    )
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeDisabled()
    resolve()
    expect(await screen.findByRole('status')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeEnabled()
  })
})
