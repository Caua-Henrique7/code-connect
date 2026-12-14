import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authService } from '../../services/auth'
import { SignupPage } from './SignupPage'

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <Routes>
        <Route path="/cadastro" element={<SignupPage />} />
        <Route path="/perfil" element={<h1>Página de perfil</h1>} />
      </Routes>
    </MemoryRouter>,
  )

describe('SignupPage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renderiza título, banner, formulário, logins sociais e link para o login', () => {
    const { container } = renderPage()
    expect(screen.getByRole('heading', { level: 1, name: 'Cadastro' })).toBeInTheDocument()
    expect(screen.getByText('Olá! Preencha seus dados.')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Mulher de óculos/ })).toHaveAttribute('src', '/IMG_2%20-%20Mobile.png')
    expect(screen.getByLabelText('Nome')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Github' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gmail' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '/login')
    expect(container.querySelector('[data-icon="login"]')).toBeInTheDocument()
  })

  it('envia os dados para o serviço de cadastro e abre o perfil', async () => {
    const register = vi.spyOn(authService, 'register').mockResolvedValue({ user: { identifier: 'Ana Souza' } })
    renderPage()
    await userEvent.type(screen.getByLabelText('Nome'), 'Ana Souza')
    await userEvent.type(screen.getByLabelText('Email'), 'ana@email.com')
    await userEvent.type(screen.getByLabelText('Senha'), 'segredo')
    await userEvent.click(screen.getByRole('button', { name: 'Cadastrar' }))
    expect(register).toHaveBeenCalledWith({ name: 'Ana Souza', email: 'ana@email.com', password: 'segredo', remember: false })
    expect(await screen.findByRole('heading', { name: 'Página de perfil' })).toBeInTheDocument()
  })

  it('aciona o cadastro social com o provedor escolhido', async () => {
    const social = vi.spyOn(authService, 'loginWithProvider').mockResolvedValue({ user: { identifier: 'google' } })
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Gmail' }))
    expect(social).toHaveBeenCalledWith('google')
    expect(await screen.findByRole('status')).toHaveTextContent('google')
  })

  it('mostra erro quando o provedor social falha', async () => {
    vi.spyOn(authService, 'loginWithProvider').mockRejectedValue(new Error('Provedor indisponível.'))
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Provedor indisponível.')
    expect(screen.getByRole('button', { name: 'Github' })).toBeEnabled()
  })
})
