import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FeedFilters, type FeedFiltersProps } from './FeedFilters'

const renderFilters = (props: Partial<FeedFiltersProps> = {}) => {
  const handlers = { onSearchChange: vi.fn(), onAddTag: vi.fn(), onRemoveTag: vi.fn(), onClear: vi.fn() }
  render(<FeedFilters search="" tags={[]} suggestions={['react', 'css']} {...handlers} {...props} />)
  return handlers
}

describe('FeedFilters', () => {
  it('sem filtros, mostra as sugestões e esconde "Limpar tudo"', async () => {
    const { onAddTag, onSearchChange } = renderFilters()
    await userEvent.type(screen.getByRole('searchbox'), 'a')
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por css' }))
    expect(onSearchChange).toHaveBeenCalledWith('a')
    expect(onAddTag).toHaveBeenCalledWith('css')
    expect(screen.queryByRole('button', { name: 'Limpar tudo' })).not.toBeInTheDocument()
  })

  it('remove um filtro ativo e limpa tudo', async () => {
    const { onRemoveTag, onClear } = renderFilters({ tags: ['react'] })
    expect(screen.queryByRole('button', { name: 'Filtrar por react' })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Remover filtro react' }))
    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    expect(onRemoveTag).toHaveBeenCalledWith('react')
    expect(onClear).toHaveBeenCalledOnce()
  })
})
