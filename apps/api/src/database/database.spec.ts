import { describe, expect, it } from 'vitest'
import { isUniqueViolation } from './database'

describe('isUniqueViolation', () => {
  it('reconhece o erro do pg direto ou embrulhado pelo Drizzle', () => {
    expect(isUniqueViolation({ code: '23505' })).toBe(true)
    expect(isUniqueViolation(Object.assign(new Error('query falhou'), { cause: { code: '23505' } }))).toBe(true)
  })

  it('ignora outros erros', () => {
    expect(isUniqueViolation({ code: '23502' })).toBe(false)
    expect(isUniqueViolation(new Error('falha'))).toBe(false)
    expect(isUniqueViolation(undefined)).toBe(false)
  })
})
