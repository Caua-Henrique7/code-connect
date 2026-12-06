import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './AppRoutes'

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  )

describe('AppRoutes', () => {
  it.each(['/', '/rota-inexistente'])('redireciona %s para o login', (path) => {
    renderAt(path)
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('navega do login para o cadastro e volta', async () => {
    renderAt('/login')
    await userEvent.click(screen.getByRole('link', { name: 'Crie seu cadastro!' }))
    expect(screen.getByRole('heading', { name: 'Cadastro' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('link', { name: 'Faça seu login!' }))
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })
})
