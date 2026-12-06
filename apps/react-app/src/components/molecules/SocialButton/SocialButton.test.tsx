import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SocialButton } from './SocialButton'

describe('SocialButton', () => {
  it('renderiza ícone e legenda e dispara onClick', async () => {
    const onClick = vi.fn()
    const { container } = render(<SocialButton label="Github" iconSrc="/Github.svg" onClick={onClick} />)
    expect(container.querySelector('img')).toHaveAttribute('src', '/Github.svg')
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('não dispara quando desabilitado', async () => {
    const onClick = vi.fn()
    render(<SocialButton label="Gmail" iconSrc="/Google.svg" onClick={onClick} disabled />)
    await userEvent.click(screen.getByRole('button', { name: 'Gmail' }))
    expect(onClick).not.toHaveBeenCalled()
  })
})
