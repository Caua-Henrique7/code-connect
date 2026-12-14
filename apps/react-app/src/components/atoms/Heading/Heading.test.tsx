import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it } from 'vitest'
import { Heading } from './Heading'

describe('Heading', () => {
  it('renderiza um h1 por padrão', () => {
    render(<Heading>Login</Heading>)
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument()
  })

  it('respeita o nível informado', () => {
    render(<Heading level={2}>Cadastro</Heading>)
    expect(screen.getByRole('heading', { level: 2, name: 'Cadastro' })).toBeInTheDocument()
  })

  it('repassa id, tabIndex e ref para o título', () => {
    const ref = createRef<HTMLHeadingElement>()
    render(
      <Heading id="titulo" tabIndex={-1} ref={ref}>
        Perfil
      </Heading>,
    )
    const heading = screen.getByRole('heading', { name: 'Perfil' })
    expect(heading).toHaveAttribute('id', 'titulo')
    expect(heading).toHaveAttribute('tabindex', '-1')
    expect(ref.current).toBe(heading)
  })
})
