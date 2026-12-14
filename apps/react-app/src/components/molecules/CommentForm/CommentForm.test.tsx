import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CommentForm } from './CommentForm'

const renderForm = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  render(<CommentForm label="Escreva um comentário" submitLabel="Comentar" onSubmit={onSubmit} />)
  return { onSubmit, field: screen.getByRole('textbox', { name: 'Escreva um comentário' }) }
}

describe('CommentForm', () => {
  it('envia o texto aparado e limpa o campo', async () => {
    const { onSubmit, field } = renderForm()
    await userEvent.type(field, '  Muito bom!  ')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(onSubmit).toHaveBeenCalledWith('Muito bom!')
    expect(field).toHaveValue('')
  })

  it('não envia comentário vazio', async () => {
    const { onSubmit, field } = renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Escreva o comentário.')
    expect(field).toHaveAccessibleDescription('Escreva o comentário.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('mostra a falha e mantém o texto', async () => {
    const { field } = renderForm(vi.fn().mockRejectedValue(new Error('Sem conexão.')))
    await userEvent.type(field, 'Oi')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.')
    expect(field).toHaveValue('Oi')
  })
})
