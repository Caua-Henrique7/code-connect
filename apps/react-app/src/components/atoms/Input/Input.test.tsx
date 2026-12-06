import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Input } from './Input'

describe('Input', () => {
  it('aceita digitação', async () => {
    render(<Input aria-label="usuário" />)
    const input = screen.getByRole('textbox', { name: 'usuário' })
    await userEvent.type(input, 'usuario123')
    expect(input).toHaveValue('usuario123')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('marca o estado inválido', () => {
    render(<Input aria-label="usuário" invalid />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })
})
