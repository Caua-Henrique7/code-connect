import MockAdapter from 'axios-mock-adapter'
import { afterAll, afterEach, describe, expect, it } from 'vitest'
import { ApiError, api, GENERIC_ERROR } from './http'
import { TOKEN_KEY } from './tokenStore'

const mock = new MockAdapter(api)
const sentAuthorization = () => mock.history[0].headers?.Authorization

describe('api (cliente axios)', () => {
  afterEach(() => {
    mock.reset()
    localStorage.clear()
    sessionStorage.clear()
  })

  afterAll(() => mock.restore())

  it('envia o token salvo como Bearer', async () => {
    sessionStorage.setItem(TOKEN_KEY, 'token-123')
    mock.onGet('/users/me').replyOnce(200, {})
    await api.get('/users/me')
    expect(sentAuthorization()).toBe('Bearer token-123')
  })

  it('não envia Authorization sem token', async () => {
    mock.onGet('/users/me').replyOnce(200, {})
    await api.get('/users/me')
    expect(sentAuthorization()).toBeUndefined()
  })

  it('não sobrescreve um Authorization explícito', async () => {
    localStorage.setItem(TOKEN_KEY, 'token-123')
    mock.onGet('/users/me').replyOnce(200, {})
    await api.get('/users/me', { headers: { Authorization: 'Bearer outro' } })
    expect(sentAuthorization()).toBe('Bearer outro')
  })

  it('transforma a resposta de erro em ApiError com a mensagem e o status da API', async () => {
    mock.onPost('/users').replyOnce(409, { statusCode: 409, message: 'Este email já está cadastrado.' })
    const promise = api.post('/users', {})
    await expect(promise).rejects.toBeInstanceOf(ApiError)
    await expect(promise).rejects.toMatchObject({ message: 'Este email já está cadastrado.', status: 409 })
  })

  it('usa a mensagem genérica quando o corpo do erro não tem message', async () => {
    mock.onGet('/users/me').replyOnce(500, 'Internal Server Error')
    await expect(api.get('/users/me')).rejects.toMatchObject({ message: GENERIC_ERROR, status: 500 })
  })

  it('não mexe no storage num 401 de requisição sem token', async () => {
    mock.onPost('/sessions').replyOnce(401, { message: 'Email ou senha inválidos.' })
    await expect(api.post('/sessions', {})).rejects.toMatchObject({ status: 401 })
    expect(localStorage.length + sessionStorage.length).toBe(0)
  })
})
