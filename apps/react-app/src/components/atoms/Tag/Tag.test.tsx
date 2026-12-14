import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Tag } from './Tag'

describe('Tag', () => {
  it('é só texto quando não tem ação', () => {
    render(<Tag name="front-end" />)
    expect(screen.getByText('Front-end')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('pode ser clicada', async () => {
    const onClick = vi.fn()
    render(<Tag name="react" onClick={onClick} actionLabel="Filtrar por react" />)
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por react' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  it('pode ser removida', async () => {
    const onRemove = vi.fn()
    render(<Tag name="react" active onRemove={onRemove} actionLabel="Remover filtro react" />)
    const button = screen.getByRole('button', { name: 'Remover filtro react' })
    expect(button.querySelector('[data-icon="close"]')).toBeInTheDocument()
    await userEvent.click(button)
    expect(onRemove).toHaveBeenCalledOnce()
  })
})
