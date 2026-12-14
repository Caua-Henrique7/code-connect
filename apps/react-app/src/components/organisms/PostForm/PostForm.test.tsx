import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PostForm } from './PostForm'

const renderForm = (onSubmit = vi.fn().mockResolvedValue(undefined)) => {
  const onDiscard = vi.fn()
  render(<PostForm onSubmit={onSubmit} onDiscard={onDiscard} />)
  return { onSubmit, onDiscard }
}

const choose = (file: File) => fireEvent.change(screen.getByTestId('image-input'), { target: { files: [file] } })

const fill = async () => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Nome do projeto' }), ' Botões ')
  await userEvent.type(screen.getByRole('textbox', { name: 'Descrição' }), 'Kit')
}

describe('PostForm', () => {
  beforeEach(() => {
    // O jsdom não cria URLs de arquivos.
    URL.createObjectURL = vi.fn(() => 'blob:previa')
    URL.revokeObjectURL = vi.fn()
  })
  afterEach(() => vi.restoreAllMocks())

  it('publica com os valores preenchidos e a imagem', async () => {
    const { onSubmit } = renderForm()
    const image = new File(['x'], 'projeto.png', { type: 'image/png' })
    await fill()
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'react{Enter}')
    choose(image)

    expect(screen.getByRole('img', { name: /imagem do projeto/i })).toHaveAttribute('src', 'blob:previa')
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(onSubmit).toHaveBeenCalledWith({ title: 'Botões', description: 'Kit', code: '', tags: ['react'], image })
  })

  it('exige nome e descrição, levando o foco ao primeiro erro', async () => {
    const { onSubmit } = renderForm()
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    const title = screen.getByRole('textbox', { name: 'Nome do projeto' })
    expect(title).toHaveFocus()
    expect(title).toHaveAccessibleDescription('Informe o nome do projeto.')
    expect(screen.getByRole('textbox', { name: 'Descrição' })).toHaveAccessibleDescription('Informe a descrição.')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it.each([
    [new File(['x'], 'a.svg', { type: 'image/svg+xml' }), 'Envie uma imagem PNG, JPG ou WebP.'],
    [new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'a.png', { type: 'image/png' }), 'A imagem deve ter no máximo 2 MB.'],
  ])('recusa arquivo inválido', (file, message) => {
    renderForm()
    choose(file)
    expect(screen.getByRole('alert')).toHaveTextContent(message)
    expect(screen.queryByRole('button', { name: /remover imagem/i })).not.toBeInTheDocument()
  })

  it('remove a imagem escolhida e descarta', async () => {
    const { onDiscard } = renderForm()
    choose(new File(['x'], 'a.png', { type: 'image/png' }))
    await userEvent.click(screen.getByRole('button', { name: 'Remover imagem a.png' }))
    expect(screen.getByRole('img', { name: /sem imagem/i })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(onDiscard).toHaveBeenCalledOnce()
  })

  it('mostra o erro da API', async () => {
    renderForm(vi.fn().mockRejectedValue(new Error('Sem conexão.')))
    await fill()
    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.')
  })
})
