import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from '../../services/http'
import { tokenStore } from '../../services/tokenStore'
import { makePage, makePost } from '../shared/testing/posts'
import { FeedPage } from './FeedPage'

function Url() {
  const { pathname, search, state } = useLocation()
  return <output>{`${pathname}${search} ${state ? JSON.stringify(state) : ''}`}</output>
}

const renderFeed = (path = '/feed') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/login" element={<p>tela de login</p>} />
      </Routes>
      <Url />
    </MemoryRouter>,
  )

const url = () => document.querySelector('output')!.textContent

describe('FeedPage', () => {
  let mock: MockAdapter
  const lastParams = () => mock.history.get.filter((r) => r.url === '/posts').at(-1)!.params

  beforeEach(() => {
    mock = new MockAdapter(api)
  })
  afterEach(() => {
    mock.restore()
    tokenStore.clear()
  })

  it('lista os posts para quem não está logado', async () => {
    mock.onGet('/posts').reply(200, makePage([makePost()]))
    renderFeed()
    expect(await screen.findByRole('article', { name: 'Kit de botões' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /entre para curtir/i })).toBeInTheDocument()
  })

  it('usa os filtros da URL', async () => {
    mock.onGet('/posts').reply(200, makePage([]))
    renderFeed('/feed?q=botao&tags=react,css&sort=popular')
    expect(await screen.findByText('Nenhum post encontrado.')).toBeInTheDocument()
    expect(lastParams()).toMatchObject({ q: 'botao', tags: 'react,css', sort: 'popular' })
    expect(screen.getByRole('searchbox')).toHaveValue('botao')
  })

  it('busca na API depois que a digitação para, e limpa tudo', async () => {
    mock.onGet('/posts').reply(200, makePage([makePost()]))
    renderFeed()
    await screen.findByRole('article')
    await userEvent.type(screen.getByRole('searchbox'), 'react')

    await waitFor(() => expect(lastParams()).toMatchObject({ q: 'react' }))
    expect(mock.history.get).toHaveLength(2)
    expect(url()).toContain('/feed?q=react')

    await userEvent.click(screen.getByRole('button', { name: 'Limpar tudo' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    await waitFor(() => expect(lastParams().q).toBeUndefined())
  })

  it('filtra pela tag do card e ordena por popularidade', async () => {
    mock.onGet('/posts').reply(200, makePage([makePost({ tags: ['css'] })]))
    renderFeed()
    await userEvent.click(await screen.findByRole('button', { name: 'Filtrar por css' }))
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    await waitFor(() => expect(lastParams()).toMatchObject({ tags: 'css', sort: 'popular' }))
    expect(screen.getByRole('button', { name: 'Remover filtro css' })).toBeInTheDocument()
  })

  it('carrega a próxima página', async () => {
    mock.onGet('/posts').replyOnce(200, makePage([makePost()], { total: 2, totalPages: 2 }))
    mock.onGet('/posts').replyOnce(200, makePage([makePost({ id: '2', title: 'Outro' })], { page: 2, total: 2, totalPages: 2 }))
    renderFeed()
    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }))
    expect(await screen.findByRole('article', { name: 'Outro' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument()
  })

  it('curte com sessão e desfaz se a API falhar', async () => {
    tokenStore.set('jwt', false)
    mock.onGet('/posts').reply(200, makePage([makePost()]))
    mock.onPut('/posts/1/likes/me').replyOnce(204)
    mock.onDelete('/posts/1/likes/me').replyOnce(500, { message: 'Falhou.' })
    renderFeed()

    await userEvent.click(await screen.findByRole('button', { name: 'Curtir, 2 curtidas' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Curtir, 3 curtidas' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Falhou.')
    expect(screen.getByRole('button', { name: 'Curtir, 3 curtidas' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('vai para o login quando a sessão venceu ao curtir', async () => {
    tokenStore.set('vencido', false)
    mock.onGet('/posts').reply(200, makePage([makePost()]))
    mock.onPut('/posts/1/likes/me').reply(401, { message: 'Token de acesso inválido ou expirado.' })
    renderFeed()
    await userEvent.click(await screen.findByRole('button', { name: 'Curtir, 2 curtidas' }))
    expect(await screen.findByText('tela de login')).toBeInTheDocument()
    expect(document.querySelector('output')).toHaveTextContent('{"from":"/feed"}')
  })

  it('permite tentar de novo quando a lista falha', async () => {
    mock.onGet('/posts').replyOnce(500, { message: 'Servidor fora.' })
    mock.onGet('/posts').reply(200, makePage([makePost()]))
    renderFeed()
    expect(await screen.findByRole('alert')).toHaveTextContent('Servidor fora.')
    await userEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('article')).toBeInTheDocument()
  })
})
