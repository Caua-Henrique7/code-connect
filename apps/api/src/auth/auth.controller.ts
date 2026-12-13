import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger'
import { ErrorResponseDto } from '../common/dto/error-response.dto'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { SessionResponseDto } from './dto/session-response.dto'

@ApiTags('sessions')
@Controller('sessions')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Efetuar login',
    description: 'Valida email e senha e devolve um JWT. Nenhuma sessão é guardada no servidor, por isso a resposta é 200.',
  })
  @ApiOkResponse({ description: 'Credenciais válidas', type: SessionResponseDto })
  @ApiBadRequestResponse({ description: 'Corpo inválido', type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Email ou senha inválidos', type: ErrorResponseDto })
  login(@Body() credentials: LoginDto): Promise<SessionResponseDto> {
    return this.authService.login(credentials)
  }
}
