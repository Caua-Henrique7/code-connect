import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { users } from '../src/database/schema'
import { EmailAlreadyTakenError, UsersRepository } from '../src/users/users.repository'
import { connectTestDatabase } from './support/database'

const ana = { name: 'Ana', email: 'ana@email.com', passwordHash: 'salt:hash' }

describe('UsersRepository (Postgres)', () => {
  const { db, close } = connectTestDatabase()
  const repository = new UsersRepository(db)

  beforeEach(async () => {
    await db.delete(users)
  })

  afterAll(async () => {
    await close()
  })

  it('grava o usuário com id e data gerados pelo banco', async () => {
    const user = await repository.create(ana)
    expect(user).toMatchObject(ana)
    expect(user.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(user.createdAt).toBeInstanceOf(Date)
    expect(await repository.findById(user.id)).toEqual(user)
    expect(await repository.findByEmail(ana.email)).toEqual(user)
  })

  it('traduz a violação da restrição unique do email', async () => {
    await repository.create(ana)
    await expect(repository.create({ ...ana, name: 'Outra Ana' })).rejects.toThrow(EmailAlreadyTakenError)
  })

  it('devolve undefined para quem não existe, inclusive com id fora do formato uuid', async () => {
    expect(await repository.findByEmail('ninguem@email.com')).toBeUndefined()
    expect(await repository.findById('3f8c1d2e-6b7a-4c1e-9a52-1d2f3e4a5b6c')).toBeUndefined()
    expect(await repository.findById('inexistente')).toBeUndefined()
  })
})
