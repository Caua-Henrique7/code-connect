import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('renderiza com o rótulo e alterna ao clicar', async () => {
    const onChange = vi.fn()
    render(<Checkbox label="Lembrar-me" onChange={onChange} />)
    const checkbox = screen.getByRole('checkbox', { name: 'Lembrar-me' })
    expect(checkbox).not.toBeChecked()
    await userEvent.click(screen.getByText('Lembrar-me'))
    expect(checkbox).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('aceita estado inicial marcado', () => {
    render(<Checkbox label="Lembrar-me" defaultChecked />)
    expect(screen.getByRole('checkbox')).toBeChecked()
  })
})
