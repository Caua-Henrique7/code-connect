import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { SideMenu } from './SideMenu'

const renderMenu = (isAuthenticated: boolean) => {
  const onLogout = vi.fn()
  render(
    <MemoryRouter>
      <SideMenu isAuthenticated={isAuthenticated} onLogout={onLogout} />
    </MemoryRouter>,
  )
  return { onLogout }
}

describe('SideMenu', () => {
  it('leva às páginas da aplicação', () => {
    renderMenu(false)
    expect(screen.getByRole('navigation', { name: 'Principal' })).toBeInTheDocument()
    for (const [name, href] of [
      ['Publicar', '/publicar'],
      ['Feed', '/feed'],
      ['Perfil', '/perfil'],
      ['Sobre nós', '/sobre'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href)
    }
  })

  it('sem sessão, oferece o login', () => {
    renderMenu(false)
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: 'Sair' })).not.toBeInTheDocument()
  })

  it('com sessão, oferece sair', async () => {
    const { onLogout } = renderMenu(true)
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
