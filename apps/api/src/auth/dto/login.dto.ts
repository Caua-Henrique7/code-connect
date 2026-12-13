import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsEmail, IsNotEmpty, IsString } from 'class-validator'

export class LoginDto {
  @ApiProperty({ description: 'Email cadastrado', example: 'ana@email.com', format: 'email' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail({}, { message: 'Informe um email válido.' })
  email: string

  @ApiProperty({ description: 'Senha de acesso', example: 'segredo123' })
  @IsString({ message: 'A senha deve ser um texto.' })
  @IsNotEmpty({ message: 'Informe sua senha.' })
  password: string
}
