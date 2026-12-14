import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PostThumbnail } from './PostThumbnail'

describe('PostThumbnail', () => {
  it('mostra a imagem do projeto', () => {
    render(<PostThumbnail src="/api/uploads/a.png" title="Botões" />)
    expect(screen.getByRole('img', { name: 'Imagem do projeto Botões' })).toHaveAttribute('src', '/api/uploads/a.png')
  })

  it('mostra o placeholder quando não há imagem', () => {
    render(<PostThumbnail src={null} title="Botões" />)
    expect(screen.getByRole('img', { name: 'Projeto Botões sem imagem' })).toBeInTheDocument()
  })

  it('mostra o placeholder quando a imagem não carrega, e tenta de novo se ela mudar', () => {
    const { rerender } = render(<PostThumbnail src="/quebrada.png" title="Botões" />)
    fireEvent.error(screen.getByRole('img', { name: 'Imagem do projeto Botões' }))
    expect(screen.getByRole('img', { name: 'Projeto Botões sem imagem' })).toBeInTheDocument()

    rerender(<PostThumbnail src="/nova.png" title="Botões" />)
    expect(screen.getByRole('img', { name: 'Imagem do projeto Botões' })).toHaveAttribute('src', '/nova.png')
  })
})
