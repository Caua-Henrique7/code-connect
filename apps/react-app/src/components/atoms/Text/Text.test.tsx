import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Text } from './Text'

describe('Text', () => {
  it('renderiza o conteúdo em um parágrafo', () => {
    render(<Text>Boas-vindas!</Text>)
    const el = screen.getByText('Boas-vindas!')
    expect(el.tagName).toBe('P')
    expect(el).toHaveClass('text-base')
  })

  it('aplica a variante lead', () => {
    render(<Text variant="lead">Faça seu login.</Text>)
    expect(screen.getByText('Faça seu login.')).toHaveClass('text-xl')
  })
})
