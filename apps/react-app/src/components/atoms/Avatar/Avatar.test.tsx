import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from './Avatar'

describe('Avatar', () => {
  it.each([
    ['Maria da Silva', 'MS'],
    ['  júlio ', 'J'],
  ])('mostra as iniciais de "%s", escondidas do leitor de tela', (name, initials) => {
    render(<Avatar name={name} />)
    expect(screen.getByText(initials)).toHaveAttribute('aria-hidden', 'true')
  })

  it('tem uma versão maior', () => {
    render(<Avatar name="Ana" size="lg" />)
    expect(screen.getByText('A')).toHaveClass('size-16')
  })
})
