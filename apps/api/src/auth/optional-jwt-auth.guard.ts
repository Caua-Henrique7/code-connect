import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { extractBearerToken } from './jwt-auth.guard'
import type { AuthenticatedRequest, JwtPayload } from './jwt-payload'

/**
 * Para rotas públicas que mudam conforme quem pede: com um token válido, expõe o payload em `request.user`;
 * sem token, ou com um token inválido, a requisição segue anônima.
 */
@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const token = extractBearerToken(request.headers.authorization)
    if (token) {
      try {
        request.user = await this.jwtService.verifyAsync<JwtPayload>(token)
      } catch {
        // Token expirado ou inválido: quem pede é tratado como visitante.
      }
    }
    return true
  }
}
