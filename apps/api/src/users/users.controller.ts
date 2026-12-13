import { Body, Controller, Get, Post, Res, UnauthorizedException, UseGuards } from '@nestjs/common'
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import type { Response } from 'express'
import { CurrentUser } from '../auth/current-user.decorator'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import type { JwtPayload } from '../auth/jwt-payload'
import { ErrorResponseDto } from '../common/dto/error-response.dto'
import { CreateUserDto } from './dto/create-user.dto'
import { UserResponseDto } from './dto/user-response.dto'
import { UsersService } from './users.service'

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Cadastrar usuário' })
  @ApiCreatedResponse({
    description: 'Usuário criado',
    type: UserResponseDto,
    headers: { Location: { description: 'URL do usuário criado', schema: { type: 'string', example: '/api/users/3f8c1d2e-6b7a-4c1e-9a52-1d2f3e4a5b6c' } } },
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: ErrorResponseDto })
  @ApiConflictResponse({ description: 'Email já cadastrado', type: ErrorResponseDto })
  async create(@Body() data: CreateUserDto, @Res({ passthrough: true }) response: Response): Promise<UserResponseDto> {
    const user = await this.usersService.create(data)
    response.location(`/api/users/${user.id}`)
    return UserResponseDto.from(user)
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obter dados do usuário logado' })
  @ApiOkResponse({ description: 'Usuário autenticado', type: UserResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido, expirado ou de um usuário inexistente', type: ErrorResponseDto })
  async me(@CurrentUser() payload: JwtPayload): Promise<UserResponseDto> {
    const user = await this.usersService.findById(payload.sub)
    // O token continua válido até expirar, mas o usuário pode ter sido removido do banco nesse meio-tempo.
    if (!user) throw new UnauthorizedException('Sessão inválida. Faça login novamente.')
    return UserResponseDto.from(user)
  }
}
