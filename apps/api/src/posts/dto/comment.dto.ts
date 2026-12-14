import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import { IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator'
import type { Comment } from '../post.entity'
import { AuthorDto } from './post-response.dto'

export class CreateCommentDto {
  @ApiProperty({ description: 'Texto do comentário', example: 'Ficou muito bom!', maxLength: 1000 })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'O comentário deve ser um texto.' })
  @IsNotEmpty({ message: 'Escreva o comentário.' })
  @MaxLength(1000, { message: 'O comentário deve ter no máximo 1000 caracteres.' })
  body: string

  @ApiPropertyOptional({ description: 'Comentário respondido', format: 'uuid' })
  @IsOptional()
  @IsUUID(undefined, { message: 'O comentário respondido é inválido.' })
  parentId?: string
}

export class CommentDto {
  @ApiProperty({ format: 'uuid' })
  id: string

  @ApiProperty({ example: 'Ficou muito bom!' })
  body: string

  @ApiProperty({ format: 'date-time' })
  createdAt: string

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto

  @ApiProperty({ type: String, format: 'uuid', nullable: true, description: 'Comentário raiz respondido' })
  parentId: string | null

  @ApiProperty({ type: () => [CommentDto], description: 'Respostas; vazio nas próprias respostas' })
  replies: CommentDto[]

  static from(comment: Comment & { replies?: Comment[] }): CommentDto {
    return {
      id: comment.id,
      body: comment.body,
      createdAt: comment.createdAt.toISOString(),
      author: { id: comment.author.id, name: comment.author.name },
      parentId: comment.parentId,
      replies: (comment.replies ?? []).map((reply) => CommentDto.from(reply)),
    }
  }
}
