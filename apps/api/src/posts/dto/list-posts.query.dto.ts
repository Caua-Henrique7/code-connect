import { ApiPropertyOptional } from '@nestjs/swagger'
import { Transform, Type } from 'class-transformer'
import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator'
import type { PostSort } from '../post.entity'
import { normalizeTags } from '../tags'

export class ListPostsQueryDto {
  @ApiPropertyOptional({ description: 'Busca textual no nome, na descrição e nas tags', example: 'react', maxLength: 100 })
  @IsOptional()
  @IsString({ message: 'A busca deve ser um texto.' })
  @MaxLength(100, { message: 'A busca deve ter no máximo 100 caracteres.' })
  q?: string

  @ApiPropertyOptional({ description: 'Tags separadas por vírgula; o post precisa ter todas', example: 'react,front-end', type: String })
  @IsOptional()
  @Transform(({ value }) => normalizeTags([value].flat().flatMap((item) => (typeof item === 'string' ? item.split(',') : [item]))))
  @IsArray()
  @ArrayMaxSize(10, { message: 'Filtre por no máximo 10 tags.' })
  @IsString({ each: true, message: 'Cada tag deve ser um texto.' })
  tags?: string[]

  @ApiPropertyOptional({ description: 'Ordenação', enum: ['recent', 'popular'], default: 'recent' })
  @IsOptional()
  @IsIn(['recent', 'popular'], { message: 'A ordenação deve ser "recent" ou "popular".' })
  sort: PostSort = 'recent'

  @ApiPropertyOptional({ description: 'Página, a partir de 1', default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'A página deve ser um número inteiro.' })
  @Min(1, { message: 'A página começa em 1.' })
  @Max(10_000, { message: 'A página deve ser no máximo 10000.' })
  page: number = 1

  @ApiPropertyOptional({ description: 'Posts por página', default: 12, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'O limite deve ser um número inteiro.' })
  @Min(1, { message: 'O limite mínimo é 1.' })
  @Max(50, { message: 'O limite máximo é 50.' })
  limit: number = 12
}
