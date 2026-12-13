import { UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { beforeEach, describe, expect, it } from 'vitest'
import { createInMemoryUsersRepository } from '../users/testing/in-memory-users.repository'
import { UsersService } from '../users/users.service'
import { AuthService } from './auth.service'
import type { JwtPayload } from './jwt-payload'

describe('AuthService', () => {
  const jwtService = new JwtService({ secret: 'teste', signOptions: { expiresIn: 60 } })
  let usersService: UsersService
  let service: AuthService

  beforeEach(async () => {
    usersService = new UsersService(createInMemoryUsersRepository())
    service = new AuthService(usersService, jwtService, { secret: 'teste', expiresIn: 60 })
    await usersService.create({ name: 'Ana', email: 'ana@email.com', password: 'segredo123' })
  })

  it('devolve um JWT com o id e o email do usuário', async () => {
    const session = await service.login({ email: 'ana@email.com', password: 'segredo123' })
    expect(session).toMatchObject({ tokenType: 'Bearer', expiresIn: 60 })
    const payload = await jwtService.verifyAsync<JwtPayload>(session.accessToken)
    expect(payload).toMatchObject({ sub: (await usersService.findByEmail('ana@email.com'))?.id, email: 'ana@email.com' })
  })

  it('aceita o email com outra capitalização', async () => {
    await expect(service.login({ email: 'ANA@email.com', password: 'segredo123' })).resolves.toHaveProperty('accessToken')
  })

  it.each([
    ['senha errada', { email: 'ana@email.com', password: 'errada' }],
    ['email inexistente', { email: 'bia@email.com', password: 'segredo123' }],
  ])('recusa %s com a mesma mensagem', async (_caso, credentials) => {
    await expect(service.login(credentials)).rejects.toThrow(new UnauthorizedException('Email ou senha inválidos.'))
  })
})
