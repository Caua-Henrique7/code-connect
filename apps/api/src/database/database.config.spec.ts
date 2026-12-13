import { describe, expect, it } from 'vitest'
import { DEV_DATABASE_URL, loadDatabaseConfig } from './database.config'

describe('loadDatabaseConfig', () => {
  it('lê a URL do ambiente', () => {
    expect(loadDatabaseConfig({ DATABASE_URL: 'postgres://u:p@db:5432/app' })).toEqual({ url: 'postgres://u:p@db:5432/app' })
  })

  it('usa o Postgres do docker compose fora de produção', () => {
    expect(loadDatabaseConfig({ NODE_ENV: 'test' })).toEqual({ url: DEV_DATABASE_URL })
  })

  it('exige DATABASE_URL em produção', () => {
    expect(() => loadDatabaseConfig({ NODE_ENV: 'production' })).toThrow('DATABASE_URL')
  })
})
