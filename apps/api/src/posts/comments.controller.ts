import { Body, Controller, Get, Param, Post, Res, UseGuards } from '@nestjs/common'
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNotFoundResponse,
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
import { CommentDto, CreateCommentDto } from './dto/comment.dto'
import { PostsService } from './posts.service'

const NOT_FOUND = { description: 'Post ou comentário não encontrado', type: ErrorResponseDto }

@ApiTags('comments')
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar os comentários de um post, com as respostas (público)' })
  @ApiOkResponse({ type: [CommentDto] })
  @ApiNotFoundResponse(NOT_FOUND)
  async list(@Param('postId') postId: string): Promise<CommentDto[]> {
    const thread = await this.postsService.listComments(postId)
    return thread.map((comment) => CommentDto.from(comment))
  }

  @Get(':commentId')
  @ApiOperation({ summary: 'Obter um comentário (público)' })
  @ApiOkResponse({ type: CommentDto })
  @ApiNotFoundResponse(NOT_FOUND)
  async findOne(@Param('postId') postId: string, @Param('commentId') commentId: string): Promise<CommentDto> {
    return CommentDto.from(await this.postsService.findComment(postId, commentId))
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Comentar um post ou responder um comentário' })
  @ApiCreatedResponse({
    description: 'Comentário criado',
    type: CommentDto,
    headers: { Location: { description: 'URL do comentário criado', schema: { type: 'string' } } },
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: ErrorResponseDto })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido ou expirado', type: ErrorResponseDto })
  @ApiNotFoundResponse(NOT_FOUND)
  async create(
    @Param('postId') postId: string,
    @Body() { body, parentId }: CreateCommentDto,
    @CurrentUser() user: JwtPayload,
    @Res({ passthrough: true }) response: Response,
  ): Promise<CommentDto> {
    const comment = await this.postsService.createComment(postId, user.sub, body, parentId)
    response.location(`/api/posts/${postId}/comments/${comment.id}`)
    return CommentDto.from(comment)
  }
}
