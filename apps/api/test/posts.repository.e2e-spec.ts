import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { users } from '../src/database/schema'
import type { PostFilters } from '../src/posts/post.entity'
import { PostsRepository } from '../src/posts/posts.repository'
import { connectTestDatabase } from './support/database'

describe('PostsRepository: busca e paginação (e2e)', () => {
  const { db, close } = connectTestDatabase()
  const repository = new PostsRepository(db)
  let userId: string

  const titles = async (filters: Partial<PostFilters>) =>
    (await repository.list({ sort: 'recent', page: 1, limit: 10, ...filters })).items.map(({ title }) => title)

  beforeAll(async () => {
    await db.delete(users)
    ;[{ id: userId }] = await db.insert(users).values({ name: 'Ana', email: 'ana@email.com', passwordHash: 'x' }).returning()
    const create = (title: string, description: string, tags: string[]) =>
      repository.create({ authorId: userId, title, description, tags, code: null })
    const buttons = await create('Botões em React', 'Componentes com estados de foco', ['react', 'front-end'])
    await create('API em Node', 'Autenticação com tokens', ['node', 'back-end'])
    await create('Guia de acessibilidade', 'Contraste e leitores de tela no React', ['acessibilidade', 'front-end'])
    await repository.like(buttons, userId)
  })

  afterAll(async () => {
    await db.delete(users)
    await close()
  })

  it.each([
    ['raiz da palavra', 'componente', ['Botões em React']],
    ['começo da palavra', 'reac', ['Guia de acessibilidade', 'Botões em React']],
    ['palavra sendo digitada', 'acessibi', ['Guia de acessibilidade']],
    ['sem acento', 'botoes', ['Botões em React']],
    ['sem acento na descrição', 'autentica', ['API em Node']],
    ['tag com hífen', 'back-end', ['API em Node']],
    ['todos os termos', 'react contraste', ['Guia de acessibilidade']],
    ['palavra vazia no meio', 'botões em react', ['Botões em React']],
    ['última palavra ainda incompleta', 'guia de', ['Guia de acessibilidade']],
    ['nada encontrado', 'kubernetes', []],
  ])('busca por %s', async (_case, q, expected) => {
    expect(await titles({ q })).toEqual(expected)
  })

  it('não quebra com operadores de tsquery na busca', async () => {
    await expect(titles({ q: "a & | ! ( ' :* <->" })).resolves.toBeDefined()
  })

  it('filtra pelos posts que têm todas as tags', async () => {
    expect(await titles({ tags: ['front-end'] })).toEqual(['Guia de acessibilidade', 'Botões em React'])
    expect(await titles({ tags: ['front-end', 'react'] })).toEqual(['Botões em React'])
  })

  it('ordena por curtidas e pagina', async () => {
    expect(await titles({ sort: 'popular', limit: 1 })).toEqual(['Botões em React'])
    const second = await repository.list({ sort: 'recent', page: 2, limit: 2 })
    expect(second.total).toBe(3)
    expect(second.items.map(({ title }) => title)).toEqual(['Botões em React'])
  })

  it('conta curtidas e marca as de quem lê', async () => {
    const { items } = await repository.list({ sort: 'popular', page: 1, limit: 1, viewerId: userId })
    expect(items[0]).toMatchObject({ likesCount: 1, commentsCount: 0, likedByMe: true, author: { name: 'Ana' } })
  })
})
