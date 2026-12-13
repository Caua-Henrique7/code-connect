import { describe, expect, it } from 'vitest'
import { loadAuthConfig } from './auth.config'

describe('loadAuthConfig', () => {
  it('lê segredo e validade do ambiente', () => {
    expect(loadAuthConfig({ JWT_SECRET: 's3gr3do', JWT_EXPIRES_IN: '120' })).toEqual({ secret: 's3gr3do', expiresIn: 120 })
  })

  it('usa um segredo de desenvolvimento e 1 hora de validade por padrão', () => {
    const config = loadAuthConfig({ NODE_ENV: 'test' })
    expect(config.secret).toBeTruthy()
    expect(config.expiresIn).toBe(3600)
  })

  it('exige JWT_SECRET em produção', () => {
    expect(() => loadAuthConfig({ NODE_ENV: 'production' })).toThrow('JWT_SECRET')
  })

  it('rejeita uma validade inválida', () => {
    expect(() => loadAuthConfig({ JWT_SECRET: 'x', JWT_EXPIRES_IN: '1h' })).toThrow('JWT_EXPIRES_IN')
  })
})
