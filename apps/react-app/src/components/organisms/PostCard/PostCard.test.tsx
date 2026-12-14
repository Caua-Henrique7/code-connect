import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PostCard, type PostCardProps } from './PostCard'

const post = {
  id: '1',
  title: 'Kit de botões',
  description: 'Botões acessíveis',
  tags: ['react'],
  thumbnailUrl: null,
  author: { name: 'Júlio Ramos' },
  likesCount: 2,
  commentsCount: 0,
  likedByMe: false,
}

const renderCard = (props: Partial<PostCardProps> = {}) =>
  render(
    <MemoryRouter>
      <PostCard post={post} isAuthenticated onToggleLike={() => {}} {...props} />
    </MemoryRouter>,
  )

describe('PostCard', () => {
  it('mostra o post no feed, com link para o detalhe e placeholder sem imagem', () => {
    renderCard()
    expect(screen.getByRole('article', { name: 'Kit de botões' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Kit de botões')
    expect(screen.getByRole('link', { name: 'Kit de botões' })).toHaveAttribute('href', '/posts/1')
    expect(screen.getByRole('img', { name: 'Projeto Kit de botões sem imagem' })).toBeInTheDocument()
    expect(screen.getByText('Júlio Ramos')).toBeInTheDocument()
  })

  it('no detalhe, o título é o h1 e não é um link', () => {
    renderCard({ variant: 'detail' })
    expect(screen.getByRole('heading', { level: 1, name: 'Kit de botões' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Kit de botões' })).not.toBeInTheDocument()
  })

  it('filtra pela tag e curte', async () => {
    const onTagClick = vi.fn()
    const onToggleLike = vi.fn()
    renderCard({ onTagClick, onToggleLike })
    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por react' }))
    await userEvent.click(screen.getByRole('button', { name: /curtir/i }))
    expect(onTagClick).toHaveBeenCalledWith('react')
    expect(onToggleLike).toHaveBeenCalledOnce()
  })
})
