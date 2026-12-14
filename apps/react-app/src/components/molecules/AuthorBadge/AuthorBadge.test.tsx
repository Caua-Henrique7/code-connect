import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthorBadge } from './AuthorBadge'

describe('AuthorBadge', () => {
  it('mostra as iniciais e o nome', () => {
    render(<AuthorBadge name="Gabriel Luz" />)
    expect(screen.getByText('GL')).toBeInTheDocument()
    expect(screen.getByText('Gabriel Luz')).toHaveClass('text-field')
  })

  it('escurece o nome sobre fundos claros', () => {
    render(<AuthorBadge name="Ana" tone="dark" />)
    expect(screen.getByText('Ana')).toHaveClass('text-surface')
  })
})
