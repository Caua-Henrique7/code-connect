import type { NestExpressApplication } from '@nestjs/platform-express'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { eq } from 'drizzle-orm'
import { AppModule } from '../src/app.module'
import { configureApp } from '../src/app.setup'
import { DATABASE, type Database } from '../src/database/database'
import { users } from '../src/database/schema'

const ana = { name: 'Ana Souza', email: 'ana@email.com', password: 'segredo123' }

describe('API de autenticação (e2e)', () => {
  let app: NestExpressApplication
  let db: Database

  const startApp = async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = configureApp(moduleRef.createNestApplication<NestExpressApplication>())
    await app.init()
    db = app.get<Database>(DATABASE)
  }

  beforeEach(async () => {
    await startApp()
    // Banco code_connect_test: cada teste começa sem usuários.
    await db.delete(users)
  })

  afterEach(async () => {
    await app.close()
  })

  const http = () => request(app.getHttpServer())
  const register = (body: object = ana) => http().post('/api/users').send(body)
  const login = (body: object = { email: ana.email, password: ana.password }) => http().post('/api/sessions').send(body)

  describe('POST /api/users', () => {
    it('cria o usuário: 201, Location e corpo sem senha', async () => {
      const response = await register().expect(201)
      expect(response.body).toEqual({
        id: expect.any(String),
        name: 'Ana Souza',
        email: 'ana@email.com',
        createdAt: expect.any(String),
      })
      expect(response.headers.location).toBe(`/api/users/${response.body.id}`)
    })

    it('responde 409 para email já cadastrado', async () => {
      await register().expect(201)
      const response = await register({ ...ana, email: 'ANA@email.com' }).expect(409)
      expect(response.body).toMatchObject({ statusCode: 409, message: 'Este email já está cadastrado.' })
    })

    it('responde 400 com as mensagens de validação', async () => {
      const response = await register({ name: '', email: 'x', password: '123' }).expect(400)
      expect(response.body.message).toEqual(
        expect.arrayContaining(['Informe seu nome.', 'Informe um email válido.', 'A senha deve ter pelo menos 6 caracteres.']),
      )
    })

    it('responde 400 para campos desconhecidos', async () => {
      const response = await register({ ...ana, admin: true }).expect(400)
      expect(response.body.message).toContain('property admin should not exist')
    })
  })

  describe('POST /api/sessions', () => {
    it('devolve o token para credenciais válidas', async () => {
      await register()
      const response = await login().expect(200)
      expect(response.body).toEqual({ accessToken: expect.any(String), tokenType: 'Bearer', expiresIn: 3600 })
    })

    it('responde 401 para senha errada', async () => {
      await register()
      const response = await login({ email: ana.email, password: 'errada' }).expect(401)
      expect(response.body.message).toBe('Email ou senha inválidos.')
    })

    it('responde 400 sem senha', async () => {
      await login({ email: ana.email }).expect(400)
    })
  })

  describe('GET /api/users/me', () => {
    it('devolve o usuário do token', async () => {
      const created = await register()
      const { body } = await login()
      const response = await http().get('/api/users/me').set('Authorization', `Bearer ${body.accessToken}`).expect(200)
      expect(response.body).toEqual(created.body)
    })

    it('responde 401 sem token', async () => {
      const response = await http().get('/api/users/me').expect(401)
      expect(response.body.message).toBe('Token de acesso ausente.')
    })

    it('responde 401 com token inválido', async () => {
      await http().get('/api/users/me').set('Authorization', 'Bearer abc').expect(401)
    })

    it('responde 401 quando o usuário do token não existe mais', async () => {
      await register()
      const { body } = await login()
      await db.delete(users).where(eq(users.email, ana.email))
      const response = await http().get('/api/users/me').set('Authorization', `Bearer ${body.accessToken}`).expect(401)
      expect(response.body.message).toBe('Sessão inválida. Faça login novamente.')
    })
  })

  it('mantém os usuários depois que a API reinicia', async () => {
    const created = await register().expect(201)
    await app.close()
    await startApp()

    const { body } = await login().expect(200)
    const response = await http().get('/api/users/me').set('Authorization', `Bearer ${body.accessToken}`).expect(200)
    expect(response.body).toEqual(created.body)
  })

  it('publica o Swagger com as 3 rotas e o esquema bearer', async () => {
    const { body } = await http().get('/api/docs-json').expect(200)
    expect(body.paths['/api/users'].post.responses).toHaveProperty('201')
    expect(body.paths['/api/sessions'].post.responses).toHaveProperty('200')
    expect(body.paths['/api/users/me'].get.security).toEqual([{ bearer: [] }])
    expect(body.components.securitySchemes.bearer).toMatchObject({ type: 'http', scheme: 'bearer' })
    expect(Object.keys(body.components.schemas)).toEqual(
      expect.arrayContaining(['CreateUserDto', 'UserResponseDto', 'LoginDto', 'SessionResponseDto', 'ErrorResponseDto']),
    )
  })
})
