import { BadRequestException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { UsersService } from '../users/users.service'
import { CommentsRepository } from './comments.repository'
import type { Comment, Post, PostFilters } from './post.entity'
import { PostsRepository } from './posts.repository'
import { ThumbnailStorage } from './thumbnail.storage'

export interface PostData {
  title: string
  description: string
  code?: string | null
  tags?: string[]
}

export type CommentThread = Comment & { replies: Comment[] }

const POST_NOT_FOUND = 'Post não encontrado.'
const COMMENT_NOT_FOUND = 'Comentário não encontrado.'

@Injectable()
export class PostsService {
  constructor(
    private readonly posts: PostsRepository,
    private readonly comments: CommentsRepository,
    private readonly thumbnails: ThumbnailStorage,
    private readonly users: UsersService,
  ) {}

  list(filters: PostFilters) {
    return this.posts.list(filters)
  }

  async findById(id: string, viewerId?: string): Promise<Post> {
    const post = await this.posts.findById(id, viewerId)
    if (!post) throw new NotFoundException(POST_NOT_FOUND)
    return post
  }

  async create(authorId: string, { title, description, code, tags }: PostData): Promise<Post> {
    await this.assertUserExists(authorId)
    const id = await this.posts.create({ authorId, title, description, code: code || null, tags: tags ?? [] })
    return this.findById(id, authorId)
  }

  async setThumbnail(postId: string, userId: string, image: Buffer): Promise<Post> {
    const post = await this.findById(postId, userId)
    if (post.authorId !== userId) throw new ForbiddenException('Só quem publicou o post pode trocar a imagem.')

    const thumbnailUrl = await this.thumbnails.save(image)
    await this.posts.setThumbnail(postId, thumbnailUrl)
    await this.thumbnails.remove(post.thumbnailUrl)
    return { ...post, thumbnailUrl }
  }

  async like(postId: string, userId: string): Promise<void> {
    await this.assertUserExists(userId)
    await this.findById(postId)
    await this.posts.like(postId, userId)
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.findById(postId)
    await this.posts.unlike(postId, userId)
  }

  /** Comentários raiz, cada um com as suas respostas. */
  async listComments(postId: string): Promise<CommentThread[]> {
    await this.findById(postId)
    const all = await this.comments.listByPost(postId)
    return all
      .filter((comment) => !comment.parentId)
      .map((root) => ({ ...root, replies: all.filter((comment) => comment.parentId === root.id) }))
  }

  async findComment(postId: string, commentId: string): Promise<CommentThread> {
    const thread = await this.listComments(postId)
    const comment = thread.flatMap((root) => [root, ...root.replies]).find(({ id }) => id === commentId)
    if (!comment) throw new NotFoundException(COMMENT_NOT_FOUND)
    return { replies: [], ...comment }
  }

  async createComment(postId: string, authorId: string, body: string, parentId?: string): Promise<CommentThread> {
    await this.assertUserExists(authorId)
    await this.findById(postId)

    let rootId: string | null = null
    if (parentId) {
      const parent = await this.comments.findById(parentId)
      if (!parent || parent.postId !== postId) throw new BadRequestException('O comentário respondido não existe neste post.')
      // Há um nível de respostas: responder uma resposta entra na conversa do comentário raiz.
      rootId = parent.parentId ?? parent.id
    }

    const id = await this.comments.create({ postId, authorId, parentId: rootId, body })
    const comment = await this.comments.findById(id)
    if (!comment) throw new NotFoundException(COMMENT_NOT_FOUND)
    return { ...comment, replies: [] }
  }

  /** O token continua válido até expirar, mesmo que o usuário tenha sido removido do banco. */
  private async assertUserExists(userId: string): Promise<void> {
    if (!(await this.users.findById(userId))) throw new UnauthorizedException('Sessão inválida. Faça login novamente.')
  }
}
