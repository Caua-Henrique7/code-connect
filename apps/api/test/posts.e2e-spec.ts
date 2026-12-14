import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { AppModule } from '../src/app.module'
import { configureApp } from '../src/app.setup'
import { DATABASE, type Database } from '../src/database/database'
import { users } from '../src/database/schema'

const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgAAIAAAUAAen63NgAAAAASUVORK5CYII=', 'base64')
const post = { title: 'Kit de botões', description: 'Componentes acessíveis', tags: ['React', 'front-end'], code: 'const a = 1' }

describe('API de posts (e2e)', () => {
  let app: NestExpressApplication
  let uploads: string
  let ana: string
  let bia: string

  const http = () => request(app.getHttpServer())
  const auth = (token: string) => ({ Authorization: `Bearer ${token}` })

  const signIn = async (email: string) => {
    await http().post('/api/users').send({ name: email.split('@')[0], email, password: 'segredo123' }).expect(201)
    const { body } = await http().post('/api/sessions').send({ email, password: 'segredo123' }).expect(200)
    return body.accessToken as string
  }

  const publish = async (token = ana, body: object = post) =>
    (await http().post('/api/posts').set(auth(token)).send(body).expect(201)).body

  beforeAll(async () => {
    uploads = await mkdtemp(join(tmpdir(), 'code-connect-uploads-'))
    process.env.UPLOADS_DIR = uploads
  })

  afterAll(async () => {
    delete process.env.UPLOADS_DIR
    await rm(uploads, { recursive: true, force: true })
  })

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = configureApp(moduleRef.createNestApplication<NestExpressApplication>())
    await app.init()
    // Apagar os usuários leva junto posts, curtidas e comentários (cascade).
    await app.get<Database>(DATABASE).delete(users)
    ana = await signIn('ana@email.com')
    bia = await signIn('bia@email.com')
  })

  afterEach(async () => {
    await app.close()
  })

  it('publica com 201 e Location, e exige login e dados válidos', async () => {
    const response = await http().post('/api/posts').set(auth(ana)).send(post).expect(201)
    expect(response.headers.location).toBe(`/api/posts/${response.body.id}`)
    expect(response.body).toMatchObject({ tags: ['react', 'front-end'], code: 'const a = 1', thumbnailUrl: null })

    await http().post('/api/posts').send(post).expect(401)
    const invalid = await http().post('/api/posts').set(auth(ana)).send({ title: ' ', description: '', tags: 'x' }).expect(400)
    expect(invalid.body.message).toEqual(expect.arrayContaining(['Informe o nome do projeto.', 'As tags devem ser uma lista.']))
  })

  it('mostra o feed e o detalhe sem login, com likedByMe falso', async () => {
    const { id } = await publish()
    await http().put(`/api/posts/${id}/likes/me`).set(auth(bia)).expect(204)

    const list = await http().get('/api/posts').expect(200)
    expect(list.body.meta).toEqual({ page: 1, limit: 12, total: 1, totalPages: 1 })
    expect(list.body.data[0]).toMatchObject({ id, likesCount: 1, commentsCount: 0, likedByMe: false, author: { name: 'ana' } })
    expect(list.body.data[0]).not.toHaveProperty('code')

    const asBia = await http().get(`/api/posts/${id}`).set(auth(bia)).expect(200)
    expect(asBia.body.likedByMe).toBe(true)
    const asInvalid = await http().get(`/api/posts/${id}`).set(auth('nada')).expect(200)
    expect(asInvalid.body.likedByMe).toBe(false)
  })

  it('curte e descurte de forma idempotente, só com login', async () => {
    const { id } = await publish()
    await http().put(`/api/posts/${id}/likes/me`).expect(401)
    await http().put(`/api/posts/${id}/likes/me`).set(auth(bia)).expect(204)
    await http().put(`/api/posts/${id}/likes/me`).set(auth(bia)).expect(204)
    expect((await http().get(`/api/posts/${id}`)).body.likesCount).toBe(1)
    await http().delete(`/api/posts/${id}/likes/me`).set(auth(bia)).expect(204)
    await http().delete(`/api/posts/${id}/likes/me`).set(auth(bia)).expect(204)
    expect((await http().get(`/api/posts/${id}`)).body.likesCount).toBe(0)
  })

  it('responde 404 para post inexistente ou id fora do formato', async () => {
    await http().get('/api/posts/nada').expect(404)
    await http().get('/api/posts/3f8c1d2e-6b7a-4c1e-9a52-1d2f3e4a5b6c').expect(404)
    await http().get('/api/posts/nada/comments').expect(404)
  })

  it('comenta e responde só com login; a leitura é pública', async () => {
    const { id } = await publish()
    await http().post(`/api/posts/${id}/comments`).send({ body: 'Oi' }).expect(401)
    const root = await http().post(`/api/posts/${id}/comments`).set(auth(bia)).send({ body: 'Muito bom!' }).expect(201)
    expect(root.headers.location).toBe(`/api/posts/${id}/comments/${root.body.id}`)
    await http().post(`/api/posts/${id}/comments`).set(auth(ana)).send({ body: 'Valeu', parentId: root.body.id }).expect(201)
    await http().post(`/api/posts/${id}/comments`).set(auth(ana)).send({ body: '  ' }).expect(400)

    const { body } = await http().get(`/api/posts/${id}/comments`).expect(200)
    expect(body).toMatchObject([{ body: 'Muito bom!', author: { name: 'bia' }, replies: [{ body: 'Valeu' }] }])
    await http().get(root.headers.location).expect(200)
    expect((await http().get(`/api/posts/${id}`)).body.commentsCount).toBe(2)
  })

  it('recebe a imagem do autor, serve o arquivo e apaga a anterior', async () => {
    const { id } = await publish()
    const upload = (token: string, data: Buffer, type = 'image/png') =>
      http().put(`/api/posts/${id}/thumbnail`).set(auth(token)).attach('thumbnail', data, { filename: 'a.png', contentType: type })

    await upload(bia, PNG).expect(403)
    const first = await upload(ana, PNG).expect(200)
    expect(first.body.thumbnailUrl).toMatch(/^\/api\/uploads\/[0-9a-f-]+\.png$/)
    const file = await http().get(first.body.thumbnailUrl).expect(200)
    expect(file.headers['content-type']).toBe('image/png')

    await upload(ana, PNG).expect(200)
    expect(await readdir(uploads)).toHaveLength(1)

    const fake = await upload(ana, Buffer.from('<svg></svg>')).expect(400)
    expect(fake.body.message).toBe('Envie uma imagem PNG, JPG ou WebP.')
    await http().put(`/api/posts/${id}/thumbnail`).set(auth(ana)).expect(400)
    const big = await upload(ana, Buffer.concat([PNG, Buffer.alloc(2 * 1024 * 1024)])).expect(413)
    expect(big.body.message).toBe('A imagem deve ter no máximo 2 MB.')
  })
})
