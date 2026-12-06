import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SocialLogin } from './SocialLogin'

const providers = [
  { id: 'github', label: 'Github', iconSrc: '/Github.svg' },
  { id: 'google', label: 'Gmail', iconSrc: '/Google.svg' },
]

describe('SocialLogin', () => {
  it('renderiza o divisor padrão e um botão por provedor', () => {
    render(<SocialLogin providers={providers} onSelect={vi.fn()} />)
    expect(screen.getByText('ou entre com outras contas')).toBeInTheDocument()
    expect(screen.getAllByRole('button')).toHaveLength(2)
  })

  it('chama onSelect com o id do provedor clicado', async () => {
    const onSelect = vi.fn()
    render(<SocialLogin providers={providers} onSelect={onSelect} />)
    await userEvent.click(screen.getByRole('button', { name: 'Github' }))
    await userEvent.click(screen.getByRole('button', { name: 'Gmail' }))
    expect(onSelect).toHaveBeenNthCalledWith(1, 'github')
    expect(onSelect).toHaveBeenNthCalledWith(2, 'google')
  })

  it('aceita texto de divisor customizado', () => {
    render(<SocialLogin providers={providers} onSelect={vi.fn()} dividerText="ou cadastre-se com" />)
    expect(screen.getByText('ou cadastre-se com')).toBeInTheDocument()
  })
})
