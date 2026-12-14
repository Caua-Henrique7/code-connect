import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseFilePipe,
  FileTypeValidator,
  BadRequestException,
  Post,
  Put,
  Query,
  Res,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
  PayloadTooLargeException,
  Catch,
  type ExceptionFilter,
  type ArgumentsHost,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiPayloadTooLargeResponse,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import type { Response } from 'express'
import { CurrentUser } from '../auth/current-user.decorator'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import type { JwtPayload } from '../auth/jwt-payload'
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard'
import { ErrorResponseDto } from '../common/dto/error-response.dto'
import { CreatePostDto } from './dto/create-post.dto'
import { ListPostsQueryDto } from './dto/list-posts.query.dto'
import { PostDetailDto, PostPageDto, PostSummaryDto } from './dto/post-response.dto'
import { PostsService } from './posts.service'
import { INVALID_THUMBNAIL, MAX_THUMBNAIL_BYTES } from './thumbnail.storage'

/** O multer recusa o arquivo grande antes de lê-lo por inteiro; aqui a mensagem dele vira português. */
@Catch(PayloadTooLargeException)
class ThumbnailTooLargeFilter implements ExceptionFilter {
  catch(_error: PayloadTooLargeException, host: ArgumentsHost) {
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(HttpStatus.PAYLOAD_TOO_LARGE)
      .json({ statusCode: HttpStatus.PAYLOAD_TOO_LARGE, message: 'A imagem deve ter no máximo 2 MB.', error: 'Payload Too Large' })
  }
}

const UNAUTHORIZED = { description: 'Token ausente, inválido ou expirado', type: ErrorResponseDto }
const NOT_FOUND = { description: 'Post não encontrado', type: ErrorResponseDto }

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Listar posts, com busca, filtro por tags e paginação (público)' })
  @ApiOkResponse({ type: PostPageDto })
  @ApiBadRequestResponse({ description: 'Parâmetros inválidos', type: ErrorResponseDto })
  async list(@Query() query: ListPostsQueryDto, @CurrentUser() user?: JwtPayload): Promise<PostPageDto> {
    const { items, total } = await this.postsService.list({ ...query, viewerId: user?.sub })
    const { page, limit } = query
    return {
      data: items.map((post) => PostSummaryDto.from(post)),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    }
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({ summary: 'Obter um post (público)' })
  @ApiOkResponse({ type: PostDetailDto })
  @ApiNotFoundResponse(NOT_FOUND)
  async findOne(@Param('id') id: string, @CurrentUser() user?: JwtPayload): Promise<PostDetailDto> {
    return PostDetailDto.from(await this.postsService.findById(id, user?.sub))
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Publicar um post' })
  @ApiCreatedResponse({
    description: 'Post criado',
    type: PostDetailDto,
    headers: { Location: { description: 'URL do post criado', schema: { type: 'string', example: '/api/posts/9b2a6c10-1f0e-4d7a-8c55-0a1b2c3d4e5f' } } },
  })
  @ApiBadRequestResponse({ description: 'Dados inválidos', type: ErrorResponseDto })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  async create(
    @Body() data: CreatePostDto,
    @CurrentUser() user: JwtPayload,
    @Res({ passthrough: true }) response: Response,
  ): Promise<PostDetailDto> {
    const post = await this.postsService.create(user.sub, data)
    response.location(`/api/posts/${post.id}`)
    return PostDetailDto.from(post)
  }

  @Put(':id/thumbnail')
  @UseGuards(JwtAuthGuard)
  @UseFilters(ThumbnailTooLargeFilter)
  @UseInterceptors(FileInterceptor('thumbnail', { limits: { fileSize: MAX_THUMBNAIL_BYTES, files: 1 } }))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Enviar ou trocar a imagem do post (só quem publicou)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', required: ['thumbnail'], properties: { thumbnail: { type: 'string', format: 'binary' } } } })
  @ApiOkResponse({ type: PostDetailDto })
  @ApiBadRequestResponse({ description: 'Arquivo ausente ou que não é PNG, JPG ou WebP', type: ErrorResponseDto })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  @ApiForbiddenResponse({ description: 'O post é de outra pessoa', type: ErrorResponseDto })
  @ApiNotFoundResponse(NOT_FOUND)
  @ApiPayloadTooLargeResponse({ description: 'Imagem maior que 2 MB', type: ErrorResponseDto })
  async setThumbnail(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @UploadedFile(
      new ParseFilePipe({
        validators: [new FileTypeValidator({ fileType: /^image\/(png|jpeg|webp)$/ })],
        exceptionFactory: () => new BadRequestException(INVALID_THUMBNAIL),
      }),
    )
    file: Express.Multer.File,
  ): Promise<PostDetailDto> {
    return PostDetailDto.from(await this.postsService.setThumbnail(id, user.sub, file.buffer))
  }

  @Put(':id/likes/me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Curtir um post (idempotente)' })
  @ApiNoContentResponse({ description: 'Post curtido' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  @ApiNotFoundResponse(NOT_FOUND)
  like(@Param('id') id: string, @CurrentUser() user: JwtPayload): Promise<void> {
    return this.postsService.like(id, user.sub)
  }

  @Delete(':id/likes/me')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Desfazer a curtida (idempotente)' })
  @ApiNoContentResponse({ description: 'O post não está mais curtido' })
  @ApiUnauthorizedResponse(UNAUTHORIZED)
  @ApiNotFoundResponse(NOT_FOUND)
  unlike(@Param('id') id: string, @CurrentUser() user: JwtPayload): Promise<void> {
    return this.postsService.unlike(id, user.sub)
  }
}
