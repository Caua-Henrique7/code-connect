import MockAdapter from 'axios-mock-adapter'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { api } from './http'
import { postsService, resolveAssetUrl } from './posts'

const post = { id: '1', title: 'Botões', thumbnailUrl: '/api/uploads/a.png' }
const page = { data: [post], meta: { page: 1, limit: 12, total: 1, totalPages: 1 } }

describe('postsService', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
  })
  afterEach(() => mock.restore())

  it('lista os posts, omitindo filtros vazios e juntando as tags', async () => {
    mock.onGet('/posts').reply(200, page)
    await postsService.list({ q: '', tags: [], sort: 'recent', page: 1 })
    await postsService.list({ q: 'react', tags: ['a', 'b'], sort: 'popular', page: 2 })

    expect(mock.history.get[0].params).toEqual({ q: undefined, tags: undefined, sort: 'recent', page: 1, limit: 12 })
    expect(mock.history.get[1].params).toEqual({ q: 'react', tags: 'a,b', sort: 'popular', page: 2, limit: 12 })
  })

  it('não envia código vazio ao publicar', async () => {
    mock.onPost('/posts').reply(201, post)
    await postsService.create({ title: 'T', description: 'D', code: '', tags: [] })
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ title: 'T', description: 'D', tags: [] })
  })

  it('envia a imagem como multipart', async () => {
    mock.onPut('/posts/1/thumbnail').reply(200, post)
    const file = new File(['x'], 'a.png', { type: 'image/png' })
    await postsService.uploadThumbnail('1', file)

    const request = mock.history.put[0]
    expect(request.data).toBeInstanceOf(FormData)
    expect((request.data as FormData).get('thumbnail')).toEqual(file)
  })

  it('curte, descurte e comenta nas rotas da API', async () => {
    mock.onPut('/posts/1/likes/me').reply(204)
    mock.onDelete('/posts/1/likes/me').reply(204)
    mock.onPost('/posts/1/comments').reply(201, {})
    await postsService.like('1')
    await postsService.unlike('1')
    await postsService.createComment('1', 'Oi', '2')
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ body: 'Oi', parentId: '2' })
  })

  it('resolve a imagem a partir do servidor da API quando a URL dela é absoluta', () => {
    expect(resolveAssetUrl('/api/uploads/a.png', '/api')).toBe('/api/uploads/a.png')
    expect(resolveAssetUrl('/api/uploads/a.png', 'https://api.exemplo.com/api')).toBe('https://api.exemplo.com/api/uploads/a.png')
    expect(resolveAssetUrl(null, 'https://api.exemplo.com/api')).toBeNull()
  })
})
