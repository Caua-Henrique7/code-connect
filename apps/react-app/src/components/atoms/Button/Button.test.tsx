import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('renderiza como primary e type="button" por padrão', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Login</Button>)
    const button = screen.getByRole('button', { name: 'Login' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveClass('bg-accent')
    await userEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('renderiza a variante ghost com ícone', () => {
    render(
      <Button variant="ghost" icon={<span data-testid="icon" />}>
        Voltar
      </Button>,
    )
    expect(screen.getByRole('button')).toHaveClass('bg-transparent')
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  it('não dispara clique quando desabilitado', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Login
      </Button>,
    )
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})
