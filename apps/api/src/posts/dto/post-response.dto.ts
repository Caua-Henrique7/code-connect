import { ApiProperty } from '@nestjs/swagger'
import type { Post } from '../post.entity'

export class AuthorDto {
  @ApiProperty({ format: 'uuid', example: '3f8c1d2e-6b7a-4c1e-9a52-1d2f3e4a5b6c' })
  id: string

  @ApiProperty({ example: 'Júlio Ramos' })
  name: string
}

export class PostSummaryDto {
  @ApiProperty({ format: 'uuid', example: '9b2a6c10-1f0e-4d7a-8c55-0a1b2c3d4e5f' })
  id: string

  @ApiProperty({ example: 'Kit de botões em React' })
  title: string

  @ApiProperty({ example: 'Botões acessíveis com variações.' })
  description: string

  @ApiProperty({ type: [String], example: ['react', 'front-end'] })
  tags: string[]

  @ApiProperty({ type: String, nullable: true, description: 'Imagem do projeto; `null` quando não há', example: '/api/uploads/9b2a6c10.png' })
  thumbnailUrl: string | null

  @ApiProperty({ format: 'date-time', example: '2026-12-12T13:00:00.000Z' })
  createdAt: string

  @ApiProperty({ type: AuthorDto })
  author: AuthorDto

  @ApiProperty({ example: 12 })
  likesCount: number

  @ApiProperty({ example: 3 })
  commentsCount: number

  @ApiProperty({ description: 'Se quem pediu curtiu o post; `false` sem login', example: false })
  likedByMe: boolean

  static from(post: Post): PostSummaryDto {
    return {
      id: post.id,
      title: post.title,
      description: post.description,
      tags: post.tags,
      thumbnailUrl: post.thumbnailUrl,
      createdAt: post.createdAt.toISOString(),
      author: { id: post.author.id, name: post.author.name },
      likesCount: post.likesCount,
      commentsCount: post.commentsCount,
      likedByMe: post.likedByMe,
    }
  }
}

export class PostDetailDto extends PostSummaryDto {
  @ApiProperty({ type: String, nullable: true, example: 'const soma = (a, b) => a + b' })
  code: string | null

  static from(post: Post): PostDetailDto {
    return { ...PostSummaryDto.from(post), code: post.code }
  }
}

export class PageMetaDto {
  @ApiProperty({ example: 1 })
  page: number

  @ApiProperty({ example: 12 })
  limit: number

  @ApiProperty({ description: 'Total de posts que casam com os filtros', example: 24 })
  total: number

  @ApiProperty({ example: 2 })
  totalPages: number
}

export class PostPageDto {
  @ApiProperty({ type: [PostSummaryDto] })
  data: PostSummaryDto[]

  @ApiProperty({ type: PageMetaDto })
  meta: PageMetaDto
}
