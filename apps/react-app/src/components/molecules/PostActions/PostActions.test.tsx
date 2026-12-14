import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { PostActions, type PostActionsProps } from './PostActions'

const renderActions = (props: Partial<PostActionsProps> = {}) => {
  const onToggleLike = vi.fn()
  render(
    <MemoryRouter>
      <PostActions
        postPath="/posts/1"
        title="Botões"
        likesCount={1}
        commentsCount={3}
        liked={false}
        isAuthenticated
        onToggleLike={onToggleLike}
        {...props}
      />
    </MemoryRouter>,
  )
  return { onToggleLike }
}

describe('PostActions', () => {
  it('curte quando há sessão', async () => {
    const { onToggleLike } = renderActions({ liked: true })
    const like = screen.getByRole('button', { name: 'Curtir, 1 curtida' })
    expect(like).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(like)
    expect(onToggleLike).toHaveBeenCalledOnce()
  })

  it('sem sessão, curtir leva ao login', () => {
    renderActions({ isAuthenticated: false })
    expect(screen.getByRole('link', { name: 'Entre para curtir, 1 curtida' })).toHaveAttribute('href', '/login')
    expect(screen.queryByRole('button', { name: /curtir/i })).not.toBeInTheDocument()
  })

  it('aponta para os comentários do post', () => {
    renderActions()
    expect(screen.getByRole('link', { name: '3 comentários' })).toHaveAttribute('href', '/posts/1#comentarios')
  })

  it('copia o link ao compartilhar e avisa', async () => {
    const user = userEvent.setup()
    renderActions()
    await user.click(screen.getByRole('button', { name: 'Compartilhar' }))
    expect(screen.getByRole('status')).toHaveTextContent('Link copiado!')
    await expect(navigator.clipboard.readText()).resolves.toBe(`${window.location.origin}/posts/1`)
  })
})
