import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PostGrid, type PostGridProps } from './PostGrid'

const renderGrid = (props: Partial<PostGridProps> = {}) => {
  const handlers = { onRetry: vi.fn(), onLoadMore: vi.fn() }
  render(
    <PostGrid loading={false} total={1} hasMore={false} loadingMore={false} {...handlers} {...props}>
      <li>post</li>
    </PostGrid>,
  )
  return handlers
}

describe('PostGrid', () => {
  it('lista os posts e anuncia o total', () => {
    renderGrid({ total: 24 })
    expect(screen.getByRole('listitem')).toHaveTextContent('post')
    expect(screen.getByRole('status')).toHaveTextContent('24 posts encontrados')
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each([
    [{ loading: true, total: null }, 'Carregando posts…'],
    [{ total: 0 }, 'Nenhum post encontrado.'],
  ])('informa o estado %o', (props, message) => {
    renderGrid(props)
    expect(screen.getByRole('status')).toHaveTextContent(message)
  })

  it('carrega mais e permite tentar de novo', async () => {
    const { onLoadMore, onRetry } = renderGrid({ hasMore: true, error: 'Falhou.' })
    await userEvent.click(screen.getByRole('button', { name: 'Carregar mais' }))
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Falhou.')
    expect(onLoadMore).toHaveBeenCalledOnce()
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
