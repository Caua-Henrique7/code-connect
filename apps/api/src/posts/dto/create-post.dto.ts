import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { ArrayMaxSize, IsArray, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator'
import { MAX_TAG_LENGTH, MAX_TAGS, normalizeTags } from '../tags'

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value)

export class CreatePostDto {
  @ApiProperty({ description: 'Nome do projeto', example: 'Kit de botões em React', maxLength: 120 })
  @Transform(trim)
  @IsString({ message: 'O nome do projeto deve ser um texto.' })
  @IsNotEmpty({ message: 'Informe o nome do projeto.' })
  @MaxLength(120, { message: 'O nome do projeto deve ter no máximo 120 caracteres.' })
  title: string

  @ApiProperty({ description: 'Descrição do projeto', example: 'Botões acessíveis com variações.', maxLength: 2000 })
  @Transform(trim)
  @IsString({ message: 'A descrição deve ser um texto.' })
  @IsNotEmpty({ message: 'Informe a descrição.' })
  @MaxLength(2000, { message: 'A descrição deve ter no máximo 2000 caracteres.' })
  description: string

  @ApiPropertyOptional({ description: 'Trecho de código do projeto', example: 'const soma = (a, b) => a + b', maxLength: 20000 })
  @IsOptional()
  @IsString({ message: 'O código deve ser um texto.' })
  @MaxLength(20000, { message: 'O código deve ter no máximo 20000 caracteres.' })
  code?: string

  @ApiPropertyOptional({
    description: 'Tags, guardadas em minúsculas e sem repetição',
    example: ['react', 'front-end'],
    type: [String],
    maxItems: MAX_TAGS,
  })
  @IsOptional()
  @Transform(({ value }) => (Array.isArray(value) ? normalizeTags(value) : value))
  @IsArray({ message: 'As tags devem ser uma lista.' })
  @ArrayMaxSize(MAX_TAGS, { message: `Use no máximo ${MAX_TAGS} tags.` })
  @IsString({ each: true, message: 'Cada tag deve ser um texto.' })
  @MaxLength(MAX_TAG_LENGTH, { each: true, message: `Cada tag deve ter no máximo ${MAX_TAG_LENGTH} caracteres.` })
  tags?: string[]
}
