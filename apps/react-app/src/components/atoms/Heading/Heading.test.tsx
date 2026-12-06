import { render, screen } from '@testing-library/react'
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
})
