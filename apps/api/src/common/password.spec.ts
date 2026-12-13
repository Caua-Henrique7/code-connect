import { describe, expect, it } from 'vitest'
import { hashPassword, verifyPassword } from './password'

describe('password', () => {
  it('gera um hash com salt que não contém a senha', async () => {
    const hash = await hashPassword('segredo123')
    expect(hash).toMatch(/^[0-9a-f]{32}:[0-9a-f]{128}$/)
    expect(hash).not.toContain('segredo123')
  })

  it('gera hashes diferentes para a mesma senha', async () => {
    expect(await hashPassword('segredo123')).not.toBe(await hashPassword('segredo123'))
  })

  it('aceita a senha certa e rejeita a errada', async () => {
    const hash = await hashPassword('segredo123')
    expect(await verifyPassword('segredo123', hash)).toBe(true)
    expect(await verifyPassword('outra', hash)).toBe(false)
  })

  it('rejeita um hash malformado', async () => {
    expect(await verifyPassword('segredo123', 'invalido')).toBe(false)
  })
})
