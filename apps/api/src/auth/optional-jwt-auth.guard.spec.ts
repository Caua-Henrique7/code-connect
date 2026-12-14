import type { ExecutionContext } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { describe, expect, it } from 'vitest'
import type { AuthenticatedRequest } from './jwt-payload'
import { OptionalJwtAuthGuard } from './optional-jwt-auth.guard'

const jwtService = new JwtService({ secret: 'teste' })
const guard = new OptionalJwtAuthGuard(jwtService)

async function run(authorization?: string) {
  const request: AuthenticatedRequest = { headers: { authorization } }
  const context = { switchToHttp: () => ({ getRequest: () => request }) } as unknown as ExecutionContext
  return { allowed: await guard.canActivate(context), user: request.user }
}

describe('OptionalJwtAuthGuard', () => {
  it('expõe o usuário quando o token é válido', async () => {
    const token = await jwtService.signAsync({ sub: '1', email: 'ana@email.com' })
    await expect(run(`Bearer ${token}`)).resolves.toMatchObject({ allowed: true, user: { sub: '1' } })
  })

  it.each([undefined, 'Bearer nada', 'Basic abc'])('segue como visitante com %s', async (authorization) => {
    await expect(run(authorization)).resolves.toEqual({ allowed: true, user: undefined })
  })
})
