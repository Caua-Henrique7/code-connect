import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { CodeBlock } from './CodeBlock'

describe('CodeBlock', () => {
  it('mostra o código, sem interpretar o conteúdo, em uma área que recebe foco', () => {
    render(<CodeBlock code={'<b>const a = 1</b>\n  return a'} />)
    expect(screen.getByRole('region', { name: 'Código:' })).toBeInTheDocument()
    const code = screen.getByText(/const a = 1/)
    expect(code.textContent).toBe('<b>const a = 1</b>\n  return a')
    expect(code.closest('pre')).toHaveAttribute('tabindex', '0')
  })
})
