import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { api } from '../../services/http'
import { tokenStore } from '../../services/tokenStore'
import { makePost } from '../shared/testing/posts'
import { PublishPage } from './PublishPage'

function Destination() {
  const { pathname, state } = useLocation()
  return <p>{`${pathname} ${JSON.stringify(state)}`}</p>
}

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/publicar']}>
      <Routes>
        <Route path="/publicar" element={<PublishPage />} />
        <Route path="*" element={<Destination />} />
      </Routes>
    </MemoryRouter>,
  )

const publish = async () => {
  await userEvent.type(screen.getByRole('textbox', { name: 'Nome do projeto' }), 'Botões')
  await userEvent.type(screen.getByRole('textbox', { name: 'Descrição' }), 'Kit')
  fireEvent.change(screen.getByTestId('image-input'), { target: { files: [new File(['x'], 'a.png', { type: 'image/png' })] } })
  await userEvent.click(screen.getByRole('button', { name: 'Publicar' }))
}

describe('PublishPage', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
    URL.createObjectURL = vi.fn(() => 'blob:previa')
    URL.revokeObjectURL = vi.fn()
  })
  afterEach(() => {
    mock.restore()
    tokenStore.clear()
  })

  it('manda para o login quem não tem sessão', () => {
    renderPage()
    expect(screen.getByText('/login {"from":"/publicar"}')).toBeInTheDocument()
  })

  it('cria o post, envia a imagem e abre o post', async () => {
    tokenStore.set('jwt', false)
    mock.onPost('/posts').reply(201, makePost({ id: '9' }))
    mock.onPut('/posts/9/thumbnail').reply(200, makePost({ id: '9' }))
    renderPage()
    await publish()
    expect(await screen.findByText('/posts/9 null')).toBeInTheDocument()
    expect(mock.history.put).toHaveLength(1)
  })

  it('abre o post com um aviso se só a imagem falhar', async () => {
    tokenStore.set('jwt', false)
    mock.onPost('/posts').reply(201, makePost({ id: '9' }))
    mock.onPut('/posts/9/thumbnail').reply(413, { message: 'A imagem deve ter no máximo 2 MB.' })
    renderPage()
    await publish()
    expect(await screen.findByText(/\/posts\/9 .*imagem não foi enviada/)).toBeInTheDocument()
  })

  it('volta ao feed ao descartar', async () => {
    tokenStore.set('jwt', false)
    renderPage()
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }))
    expect(screen.getByText('/feed null')).toBeInTheDocument()
  })
})
