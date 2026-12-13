import { type ExecutionContext, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { describe, expect, it } from 'vitest'
import { JwtAuthGuard } from './jwt-auth.guard'
import type { AuthenticatedRequest } from './jwt-payload'

const jwtService = new JwtService({ secret: 'teste' })
const guard = new JwtAuthGuard(jwtService)

const contextFor = (request: AuthenticatedRequest) =>
  ({ switchToHttp: () => ({ getRequest: () => request }) }) as unknown as ExecutionContext

describe('JwtAuthGuard', () => {
  it('libera um token válido e expõe o payload em request.user', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'ana@email.com' })
    const request: AuthenticatedRequest = { headers: { authorization: `Bearer ${token}` } }
    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true)
    expect(request.user).toMatchObject({ sub: '1', email: 'ana@email.com' })
  })

  it.each([
    ['sem header', {}, 'Token de acesso ausente.'],
    ['com outro esquema', { authorization: 'Basic abc' }, 'Token de acesso ausente.'],
    ['com Bearer vazio', { authorization: 'Bearer ' }, 'Token de acesso ausente.'],
    ['com token inválido', { authorization: 'Bearer abc' }, 'Token de acesso inválido ou expirado.'],
  ])('recusa a requisição %s', async (_caso, headers, message) => {
    await expect(guard.canActivate(contextFor({ headers }))).rejects.toThrow(new UnauthorizedException(message))
  })

  it('recusa um token assinado com outro segredo', async () => {
    const token = await new JwtService({ secret: 'outro' }).signAsync({ sub: '1', email: 'ana@email.com' })
    await expect(guard.canActivate(contextFor({ headers: { authorization: `Bearer ${token}` } }))).rejects.toThrow(
      'Token de acesso inválido ou expirado.',
    )
  })

  it('recusa um token expirado', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'ana@email.com', exp: Math.floor(Date.now() / 1000) - 10 })
    await expect(guard.canActivate(contextFor({ headers: { authorization: `Bearer ${token}` } }))).rejects.toThrow(
      'Token de acesso inválido ou expirado.',
    )
  })
})
