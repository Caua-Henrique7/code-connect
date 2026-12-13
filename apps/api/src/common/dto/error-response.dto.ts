import { ApiProperty } from '@nestjs/swagger'

export class ErrorResponseDto {
  @ApiProperty({ description: 'Código de status HTTP', example: 400 })
  statusCode: number

  @ApiProperty({
    description: 'Mensagem de erro, ou lista de mensagens nos erros de validação',
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'Informe um email válido.',
  })
  message: string | string[]

  @ApiProperty({ description: 'Nome do status HTTP', example: 'Bad Request' })
  error: string
}
