import { Inject, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { verifyPassword } from '../common/password'
import { UsersService } from '../users/users.service'
import { AUTH_CONFIG, type AuthConfig } from './auth.config'
import type { LoginDto } from './dto/login.dto'
import type { SessionResponseDto } from './dto/session-response.dto'
import type { JwtPayload } from './jwt-payload'

const INVALID_CREDENTIALS = 'Email ou senha inválidos.'

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    @Inject(AUTH_CONFIG) private readonly config: AuthConfig,
  ) {}

  async login({ email, password }: LoginDto): Promise<SessionResponseDto> {
    const user = await this.usersService.findByEmail(email)
    // A mesma mensagem para email inexistente e senha errada, para não revelar quem tem conta.
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException(INVALID_CREDENTIALS)
    }

    const payload: JwtPayload = { sub: user.id, email: user.email }
    const accessToken = await this.jwtService.signAsync(payload)
    return { accessToken, tokenType: 'Bearer', expiresIn: this.config.expiresIn }
  }
}
