import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { TextLink } from './TextLink'

describe('TextLink', () => {
  it('renderiza um link para a rota informada', () => {
    render(
      <MemoryRouter>
        <TextLink to="/esqueci-senha">Esqueci a senha</TextLink>
      </MemoryRouter>,
    )
    const link = screen.getByRole('link', { name: 'Esqueci a senha' })
    expect(link).toHaveAttribute('href', '/esqueci-senha')
    expect(link).toHaveClass('underline')
  })

  it('aplica a variante accent', () => {
    render(
      <MemoryRouter>
        <TextLink to="/cadastro" variant="accent">
          Crie seu cadastro!
        </TextLink>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link')).toHaveClass('text-accent')
  })
})
