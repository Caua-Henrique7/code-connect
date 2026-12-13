import { ApiProperty } from '@nestjs/swagger'

export class SessionResponseDto {
  @ApiProperty({ description: 'JWT para enviar no header `Authorization: Bearer <token>`', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string

  @ApiProperty({ description: 'Tipo do token', example: 'Bearer', enum: ['Bearer'] })
  tokenType: 'Bearer'

  @ApiProperty({ description: 'Validade do token, em segundos', example: 3600 })
  expiresIn: number
}
