import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from '../../services/http'
import { tokenStore } from '../../services/tokenStore'
import { AppLayout } from './AppLayout'

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={['/feed']}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/feed" element={<p>conteúdo do feed</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

describe('AppLayout', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
  })
  afterEach(() => {
    mock.restore()
    tokenStore.clear()
  })

  it('mostra o menu em volta da página', () => {
    renderLayout()
    expect(screen.getByRole('main')).toHaveTextContent('conteúdo do feed')
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
  })

  it('troca "Sair" por "Login" ao sair, sem mudar de página', async () => {
    mock.onGet('/users/me').reply(200, {})
    tokenStore.set('jwt', false)
    renderLayout()
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument()
    expect(screen.getByText('conteúdo do feed')).toBeInTheDocument()
    expect(tokenStore.get()).toBeNull()
  })

  it('percebe que o token venceu', async () => {
    mock.onGet('/users/me').reply(401, { message: 'Token de acesso inválido ou expirado.' })
    tokenStore.set('vencido', false)
    renderLayout()
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument()
  })
})
