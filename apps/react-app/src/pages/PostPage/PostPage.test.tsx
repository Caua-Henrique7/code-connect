import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from '../../services/http'
import { tokenStore } from '../../services/tokenStore'
import { makeComment, makePost } from '../shared/testing/posts'
import { PostPage } from './PostPage'

const renderPost = () =>
  render(
    <MemoryRouter initialEntries={['/posts/1']}>
      <Routes>
        <Route path="/posts/:id" element={<PostPage />} />
        <Route path="/login" element={<p>tela de login</p>} />
        <Route path="/feed" element={<p>tela do feed</p>} />
      </Routes>
    </MemoryRouter>,
  )

describe('PostPage', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
  })
  afterEach(() => {
    mock.restore()
    tokenStore.clear()
  })

  const reply = () => {
    mock.onGet('/posts/1').reply(200, makePost({ code: 'const a = 1', commentsCount: 1 }))
    mock.onGet('/posts/1/comments').reply(200, [makeComment()])
  }

  it('mostra o post, o código e os comentários sem login', async () => {
    reply()
    renderPost()
    expect(await screen.findByRole('heading', { level: 1, name: 'Kit de botões' })).toBeInTheDocument()
    expect(screen.getByText('const a = 1')).toBeInTheDocument()
    expect(screen.getByText('Muito bom!')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Entre para comentar' })).toBeInTheDocument()
  })

  it('comenta e responde com login', async () => {
    tokenStore.set('jwt', false)
    reply()
    mock.onPost('/posts/1/comments').replyOnce(201, makeComment({ id: 'c2', body: 'Também achei' }))
    mock.onPost('/posts/1/comments').replyOnce(201, makeComment({ id: 'c3', body: 'Valeu', parentId: 'c1' }))
    renderPost()

    await userEvent.type(await screen.findByRole('textbox', { name: 'Escreva um comentário' }), 'Também achei')
    await userEvent.click(screen.getByRole('button', { name: 'Comentar' }))
    expect(await screen.findByRole('link', { name: '2 comentários' })).toBeInTheDocument()

    await userEvent.click(screen.getAllByRole('button', { name: 'Responder Márcia' })[0])
    await userEvent.type(screen.getByRole('textbox', { name: 'Resposta para Márcia' }), 'Valeu{Tab}{Enter}')
    expect(await screen.findByText('Valeu')).toBeVisible()
    expect(JSON.parse(mock.history.post[1].data)).toEqual({ body: 'Valeu', parentId: 'c1' })
  })

  it('avisa quando o post não existe', async () => {
    mock.onGet('/posts/1').reply(404, { message: 'Post não encontrado.' })
    mock.onGet('/posts/1/comments').reply(404, { message: 'Post não encontrado.' })
    renderPost()
    expect(await screen.findByRole('heading', { name: 'Post não encontrado' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao feed' })).toBeInTheDocument()
  })

  it('leva ao feed filtrado pela tag', async () => {
    reply()
    renderPost()
    await userEvent.click(await screen.findByRole('button', { name: 'Filtrar por react' }))
    expect(screen.getByText('tela do feed')).toBeInTheDocument()
  })
})
