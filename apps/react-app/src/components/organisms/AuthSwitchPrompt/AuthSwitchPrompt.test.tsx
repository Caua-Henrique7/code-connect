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

  it('alinha à esquerda com a variante start', () => {
    const { container } = renderPrompt({ align: 'start', icon: 'login' })
    expect(container.firstElementChild).toHaveClass('items-start', 'md:flex-row')
    expect(screen.getByText('Ainda não tem conta?')).toHaveClass('text-lg')
    expect(container.querySelector('[data-icon="login"]')).toBeInTheDocument()
  })

  it('centraliza por padrão', () => {
    const { container } = renderPrompt()
    expect(container.firstElementChild).toHaveClass('items-center', 'text-center')
  })
})
