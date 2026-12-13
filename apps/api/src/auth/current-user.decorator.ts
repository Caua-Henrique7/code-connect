import { createParamDecorator, type ExecutionContext } from '@nestjs/common'
import type { AuthenticatedRequest, JwtPayload } from './jwt-payload'

/** Injeta o payload do JWT validado pelo `JwtAuthGuard`. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): JwtPayload | undefined =>
    context.switchToHttp().getRequest<AuthenticatedRequest>().user,
)
