import MockAdapter from 'axios-mock-adapter'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { ApiError, authService, TOKEN_KEY } from './auth'
import { api } from './http'

const ana = { id: '1', name: 'Ana Souza', email: 'ana@email.com', createdAt: '2026-12-12T13:00:00.000Z' }
const session = { accessToken: 'token-123', tokenType: 'Bearer', expiresIn: 3600 }

const mock = new MockAdapter(api)

/** A n-ésima requisição feita ao cliente, em ordem. */
const call = (index: number) => {
  const config = mock.history[index]
  return {
    url: config.url,
    method: config.method?.toUpperCase(),
    body: config.data ? JSON.parse(String(config.data)) : undefined,
    authorization: config.headers?.Authorization,
    contentType: config.headers?.['Content-Type'],
  }
}

describe('authService', () => {
  afterEach(() => {
    mock.reset()
    localStorage.clear()
    sessionStorage.clear()
  })

  afterAll(() => mock.restore())

  describe('login', () => {
    it('cria a sessão, guarda o token e busca o usuário logado', async () => {
      mock.onPost('/sessions').replyOnce(200, session).onGet('/users/me').replyOnce(200, ana)

      const result = await authService.login({ identifier: ' ana@email.com ', password: 'segredo', remember: false })

      expect(result).toEqual({ user: { identifier: 'Ana Souza' } })
      expect(call(0)).toMatchObject({ url: '/sessions', method: 'POST', body: { email: 'ana@email.com', password: 'segredo' } })
      expect(call(0).contentType).toBe('application/json')
      expect(call(0).authorization).toBeUndefined()
      expect(call(1)).toMatchObject({ url: '/users/me', method: 'GET', authorization: 'Bearer token-123' })
      expect(sessionStorage.getItem(TOKEN_KEY)).toBe('token-123')
      expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    })

    it('com "lembrar-me", guarda o token no localStorage', async () => {
      mock.onPost('/sessions').replyOnce(200, session).onGet('/users/me').replyOnce(200, ana)
      await authService.login({ identifier: 'ana@email.com', password: 'segredo', remember: true })
      expect(localStorage.getItem(TOKEN_KEY)).toBe('token-123')
      expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    })

    it('repassa a mensagem de erro da API', async () => {
      mock.onPost('/sessions').replyOnce(401, { statusCode: 401, message: 'Email ou senha inválidos.' })
      const promise = authService.login({ identifier: 'ana@email.com', password: 'errada', remember: false })
      await expect(promise).rejects.toThrow('Email ou senha inválidos.')
      await expect(promise).rejects.toMatchObject({ status: 401 })
      expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    })

    it('usa a primeira mensagem de uma lista de erros de validação', async () => {
      mock.onPost('/sessions').replyOnce(400, { statusCode: 400, message: ['Informe um email válido.', 'outra'] })
      await expect(authService.login({ identifier: 'ana', password: 'x', remember: false })).rejects.toThrow(
        'Informe um email válido.',
      )
    })

    it('mostra uma mensagem genérica quando o servidor não responde', async () => {
      mock.onPost('/sessions').networkErrorOnce()
      const promise = authService.login({ identifier: 'ana@email.com', password: 'segredo', remember: false })
      await expect(promise).rejects.toBeInstanceOf(ApiError)
      await expect(promise).rejects.toThrow('Não foi possível falar com o servidor. Tente novamente.')
      await expect(promise).rejects.toMatchObject({ status: 0 })
    })
  })

  describe('register', () => {
    it('cadastra o usuário e já faz login', async () => {
      mock.onPost('/users').replyOnce(201, ana)
      mock.onPost('/sessions').replyOnce(200, session)
      mock.onGet('/users/me').replyOnce(200, ana)

      const result = await authService.register({ name: 'Ana Souza', email: 'ana@email.com', password: 'segredo', remember: true })

      expect(result).toEqual({ user: { identifier: 'Ana Souza' } })
      expect(call(0)).toMatchObject({
        url: '/users',
        method: 'POST',
        body: { name: 'Ana Souza', email: 'ana@email.com', password: 'segredo' },
      })
      expect(call(1)).toMatchObject({ url: '/sessions', body: { email: 'ana@email.com', password: 'segredo' } })
      expect(localStorage.getItem(TOKEN_KEY)).toBe('token-123')
    })

    it('não faz login se o cadastro falhar', async () => {
      mock.onPost('/users').replyOnce(409, { statusCode: 409, message: 'Este email já está cadastrado.' })
      await expect(
        authService.register({ name: 'Ana', email: 'ana@email.com', password: 'segredo', remember: false }),
      ).rejects.toThrow('Este email já está cadastrado.')
      expect(mock.history).toHaveLength(1)
    })
  })

  describe('getCurrentUser e logout', () => {
    it('exige um token salvo', async () => {
      await expect(authService.getCurrentUser()).rejects.toThrow('Faça login para continuar.')
      expect(mock.history).toHaveLength(0)
    })

    it('descarta o token quando a API responde 401', async () => {
      localStorage.setItem(TOKEN_KEY, 'expirado')
      mock.onGet('/users/me').replyOnce(401, { statusCode: 401, message: 'Token de acesso inválido ou expirado.' })
      await expect(authService.getCurrentUser()).rejects.toThrow('Token de acesso inválido ou expirado.')
      expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
    })

    it('mantém o token numa falha de rede', async () => {
      localStorage.setItem(TOKEN_KEY, 'token-123')
      mock.onGet('/users/me').networkErrorOnce()
      await expect(authService.getCurrentUser()).rejects.toThrow()
      expect(localStorage.getItem(TOKEN_KEY)).toBe('token-123')
    })

    it('logout remove o token', () => {
      localStorage.setItem(TOKEN_KEY, 'a')
      sessionStorage.setItem(TOKEN_KEY, 'b')
      authService.logout()
      expect(localStorage.getItem(TOKEN_KEY)).toBeNull()
      expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
    })
  })
})
