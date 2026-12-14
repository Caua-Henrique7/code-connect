import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProfileCard } from './ProfileCard'

const ana = { name: 'Ana Maria Souza', email: 'ana@email.com', createdAt: '2026-12-12T13:00:00.000Z' }

describe('ProfileCard', () => {
  it('mostra nome, email, data de cadastro e as iniciais', () => {
    render(<ProfileCard {...ana} onLogout={() => {}} />)
    expect(screen.getByRole('region', { name: 'Seus dados' })).toBeInTheDocument()
    expect(screen.getByText('Ana Maria Souza')).toBeInTheDocument()
    expect(screen.getByText('ana@email.com')).toBeInTheDocument()
    expect(screen.getByText('12 de dezembro de 2026')).toHaveAttribute('datetime', ana.createdAt)
    expect(screen.getByText('AS')).toHaveAttribute('aria-hidden', 'true')
  })

  it('usa uma inicial só quando há um único nome', () => {
    render(<ProfileCard {...ana} name="ana" onLogout={() => {}} />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('chama onLogout ao clicar em Sair', async () => {
    const onLogout = vi.fn()
    render(<ProfileCard {...ana} onLogout={onLogout} />)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onLogout).toHaveBeenCalledOnce()
  })
})
