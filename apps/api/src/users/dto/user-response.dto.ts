import { ApiProperty } from '@nestjs/swagger'
import type { User } from '../user.entity'

export class UserResponseDto {
  @ApiProperty({ description: 'Identificador do usuário', example: '3f8c1d2e-6b7a-4c1e-9a52-1d2f3e4a5b6c', format: 'uuid' })
  id: string

  @ApiProperty({ description: 'Nome do usuário', example: 'Ana Souza' })
  name: string

  @ApiProperty({ description: 'Email do usuário', example: 'ana@email.com', format: 'email' })
  email: string

  @ApiProperty({ description: 'Data de cadastro', example: '2026-12-12T13:00:00.000Z', format: 'date-time' })
  createdAt: string

  /** Monta a representação pública, sem o hash da senha. */
  static from(user: User): UserResponseDto {
    return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt.toISOString() }
  }
}
