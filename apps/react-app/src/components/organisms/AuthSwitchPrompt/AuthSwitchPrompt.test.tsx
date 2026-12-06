import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AuthSwitchPrompt } from './AuthSwitchPrompt'

function renderPrompt(props: Partial<Parameters<typeof AuthSwitchPrompt>[0]> = {}) {
  return render(
    <MemoryRouter>
      <AuthSwitchPrompt question="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" {...props} />
    </MemoryRouter>,
  )
}

describe('AuthSwitchPrompt', () => {
  it('renderiza a pergunta e o link com ícone padrão', () => {
    const { container } = renderPrompt()
    expect(screen.getByText('Ainda não tem conta?')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crie seu cadastro!' })).toHaveAttribute('href', '/cadastro')
    expect(container.querySelector('[data-icon="clipboard"]')).toBeInTheDocument()
  })

  it('aceita outro destino e ícone', () => {
    const { container } = renderPrompt({ question: 'Já tem conta?', linkLabel: 'Faça seu login!', to: '/login', icon: 'arrow-right' })
    expect(screen.getByRole('link', { name: 'Faça seu login!' })).toHaveAttribute('href', '/login')
    expect(container.querySelector('[data-icon="arrow-right"]')).toBeInTheDocument()
  })
})
