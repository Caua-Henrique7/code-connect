import { BadRequestException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { randomUUID } from 'node:crypto'
import { beforeEach, describe, expect, it } from 'vitest'
import { InMemoryUsersRepository } from '../users/testing/in-memory-users.repository'
import type { UsersRepository } from '../users/users.repository'
import { UsersService } from '../users/users.service'
import type { CommentsRepository } from './comments.repository'
import type { PostsRepository } from './posts.repository'
import { PostsService } from './posts.service'
import { normalizeTags } from './tags'
import { InMemoryCommentsRepository, InMemoryPostsRepository, InMemoryThumbnailStorage } from './testing/in-memory-posts'
import type { ThumbnailStorage } from './thumbnail.storage'

const data = { title: 'Botões', description: 'Kit de botões', tags: ['react'] }

describe('PostsService', () => {
  let service: PostsService
  let storage: InMemoryThumbnailStorage
  let ana: string
  let bia: string

  beforeEach(async () => {
    const users = new InMemoryUsersRepository()
    ana = (await users.create({ name: 'Ana', email: 'ana@email.com', passwordHash: 'x' })).id
    bia = (await users.create({ name: 'Bia', email: 'bia@email.com', passwordHash: 'x' })).id
    storage = new InMemoryThumbnailStorage()
    service = new PostsService(
      new InMemoryPostsRepository(users) as unknown as PostsRepository,
      new InMemoryCommentsRepository(users) as unknown as CommentsRepository,
      storage as unknown as ThumbnailStorage,
      new UsersService(users as unknown as UsersRepository),
    )
  })

  it('normaliza as tags', () => {
    expect(normalizeTags([' React ', 'react', 'Front   End', ''])).toEqual(['react', 'front end'])
  })

  it('cria o post com o autor e sem código quando ele vem vazio', async () => {
    const post = await service.create(ana, { ...data, code: '' })
    expect(post).toMatchObject({ title: 'Botões', code: null, author: { id: ana, name: 'Ana' }, likesCount: 0 })
  })

  it('não publica nem curte por um usuário que não existe mais', async () => {
    await expect(service.create(randomUUID(), data)).rejects.toBeInstanceOf(UnauthorizedException)
    const post = await service.create(ana, data)
    await expect(service.like(post.id, randomUUID())).rejects.toBeInstanceOf(UnauthorizedException)
  })

  it('responde 404 para um post inexistente', async () => {
    const missing = randomUUID()
    await expect(service.findById(missing)).rejects.toBeInstanceOf(NotFoundException)
    await expect(service.like(missing, ana)).rejects.toBeInstanceOf(NotFoundException)
    await expect(service.listComments(missing)).rejects.toBeInstanceOf(NotFoundException)
  })

  it('curte e descurte de forma idempotente', async () => {
    const { id } = await service.create(ana, data)
    await service.like(id, bia)
    await service.like(id, bia)
    expect(await service.findById(id, bia)).toMatchObject({ likesCount: 1, likedByMe: true })
    await service.unlike(id, bia)
    await service.unlike(id, bia)
    expect(await service.findById(id, bia)).toMatchObject({ likesCount: 0, likedByMe: false })
  })

  it('só deixa o autor trocar a imagem, e apaga a anterior', async () => {
    const { id } = await service.create(ana, data)
    await expect(service.setThumbnail(id, bia, Buffer.from(''))).rejects.toBeInstanceOf(ForbiddenException)
    expect(storage.files.size).toBe(0)

    await service.setThumbnail(id, ana, Buffer.from(''))
    const second = await service.setThumbnail(id, ana, Buffer.from(''))
    expect([...storage.files]).toEqual([second.thumbnailUrl])
  })

  it('prende a resposta de uma resposta ao comentário raiz', async () => {
    const { id } = await service.create(ana, data)
    const root = await service.createComment(id, bia, 'Muito bom!')
    const reply = await service.createComment(id, ana, 'Obrigada!', root.id)
    const nested = await service.createComment(id, bia, 'De nada', reply.id)

    expect(nested.parentId).toBe(root.id)
    const thread = await service.listComments(id)
    expect(thread).toHaveLength(1)
    expect(thread[0].replies.map(({ body }) => body)).toEqual(['Obrigada!', 'De nada'])
    await expect(service.findComment(id, reply.id)).resolves.toMatchObject({ body: 'Obrigada!' })
  })

  it('recusa responder um comentário de outro post', async () => {
    const first = await service.create(ana, data)
    const second = await service.create(ana, data)
    const comment = await service.createComment(first.id, bia, 'Oi')
    await expect(service.createComment(second.id, bia, 'Oi', comment.id)).rejects.toBeInstanceOf(BadRequestException)
  })
})
