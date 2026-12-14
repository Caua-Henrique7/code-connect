import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { CommentsSection } from './CommentsSection'

const comments = [
  {
    id: '1',
    body: 'Muito bom!',
    author: { name: 'Márcia' },
    replies: [{ id: '2', body: 'Obrigado!', author: { name: 'Júlio' }, replies: [] }],
  },
]

const renderSection = (isAuthenticated: boolean, items = comments) => {
  const onSubmit = vi.fn().mockResolvedValue(undefined)
  render(
    <MemoryRouter>
      <CommentsSection comments={items} isAuthenticated={isAuthenticated} onSubmit={onSubmit} />
    </MemoryRouter>,
  )
  return { onSubmit }
}

describe('CommentsSection', () => {
  it('mostra e oculta as respostas', async () => {
    renderSection(false)
    expect(screen.getByText('Obrigado!')).not.toBeVisible()
    await userEvent.click(screen.getByRole('button', { name: 'Ver respostas' }))
    expect(screen.getByText('Obrigado!')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Ocultar respostas' })).toHaveAttribute('aria-expanded', 'true')
  })

  it('sem sessão, comentar e responder levam ao login', () => {
    renderSection(false)
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entre para comentar' })).toHaveAttribute('href', '/login')
    expect(screen.getByRole('link', { name: 'Responder Márcia (entre para responder)' })).toBeInTheDocument()
  })

  it('com sessão, comenta', async () => {
    const { onSubmit } = renderSection(true)
    await userEvent.type(screen.getByRole('textbox', { name: 'Escreva um comentário' }), 'Legal')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(onSubmit).toHaveBeenCalledWith('Legal')
  })

  it('responde uma resposta na conversa do comentário raiz', async () => {
    const { onSubmit } = renderSection(true)
    await userEvent.click(screen.getByRole('button', { name: 'Ver respostas' }))
    await userEvent.click(screen.getByRole('button', { name: 'Responder Júlio' }))
    const field = screen.getByRole('textbox', { name: 'Resposta para Júlio' })
    expect(field).toHaveFocus()
    await userEvent.type(field, 'De nada{Tab}{Enter}')
    expect(onSubmit).toHaveBeenCalledWith('De nada', '1')
    expect(screen.queryByRole('textbox', { name: 'Resposta para Júlio' })).not.toBeInTheDocument()
  })

  it('avisa quando não há comentários', () => {
    renderSection(true, [])
    expect(screen.getByText('Ainda não há comentários.')).toBeInTheDocument()
  })
})
