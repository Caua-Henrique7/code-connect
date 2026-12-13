import { ConflictException } from '@nestjs/common'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { verifyPassword } from '../common/password'
import { createInMemoryUsersRepository } from './testing/in-memory-users.repository'
import { EmailAlreadyTakenError } from './users.repository'
import { UsersService } from './users.service'

describe('UsersService', () => {
  let service: UsersService

  beforeEach(() => {
    service = new UsersService(createInMemoryUsersRepository())
  })

  it('cria o usuário com id, email normalizado e senha em hash', async () => {
    const user = await service.create({ name: ' Ana Souza ', email: ' Ana@Email.COM ', password: 'segredo123' })
    expect(user).toMatchObject({ name: 'Ana Souza', email: 'ana@email.com' })
    expect(user.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(user.createdAt).toBeInstanceOf(Date)
    expect(user.passwordHash).not.toContain('segredo123')
    expect(await verifyPassword('segredo123', user.passwordHash)).toBe(true)
  })

  it('recusa um email já cadastrado, sem diferenciar maiúsculas', async () => {
    await service.create({ name: 'Ana', email: 'ana@email.com', password: 'segredo123' })
    await expect(service.create({ name: 'Outra Ana', email: 'ANA@email.com', password: 'segredo123' })).rejects.toThrow(
      ConflictException,
    )
  })

  it('busca por email e por id', async () => {
    const user = await service.create({ name: 'Ana', email: 'ana@email.com', password: 'segredo123' })
    expect(await service.findByEmail('ANA@EMAIL.COM')).toBe(user)
    expect(await service.findById(user.id)).toBe(user)
    expect(await service.findById('inexistente')).toBeUndefined()
  })

  it('responde 409 quando o banco recusa o email num cadastro simultâneo', async () => {
    // A checagem prévia não vê o outro cadastro; quem barra é a restrição unique do banco.
    const repository = createInMemoryUsersRepository()
    vi.spyOn(repository, 'findByEmail').mockResolvedValue(undefined)
    vi.spyOn(repository, 'create').mockRejectedValue(new EmailAlreadyTakenError())
    const racing = new UsersService(repository)
    await expect(racing.create({ name: 'Ana', email: 'ana@email.com', password: 'segredo123' })).rejects.toThrow(
      new ConflictException('Este email já está cadastrado.'),
    )
  })

  it('propaga outros erros do banco', async () => {
    const repository = createInMemoryUsersRepository()
    vi.spyOn(repository, 'create').mockRejectedValue(new Error('conexão recusada'))
    await expect(
      new UsersService(repository).create({ name: 'Ana', email: 'ana@email.com', password: 'segredo123' }),
    ).rejects.toThrow('conexão recusada')
  })
})
