import { randomUUID } from 'node:crypto'
import type { InMemoryUsersRepository } from '../../users/testing/in-memory-users.repository'
import type { CommentsRepository } from '../comments.repository'
import type { Comment, NewComment, NewPost, Post, PostFilters } from '../post.entity'
import type { PostsRepository } from '../posts.repository'
import type { ThumbnailStorage } from '../thumbnail.storage'

type PostsContract = Pick<PostsRepository, 'create' | 'findById' | 'list' | 'setThumbnail' | 'like' | 'unlike'>
type CommentsContract = Pick<CommentsRepository, 'create' | 'findById' | 'listByPost'>

type StoredPost = Omit<Post, 'author' | 'likesCount' | 'commentsCount' | 'likedByMe'>

const author = (users: InMemoryUsersRepository, id: string) => ({ id, name: users.users.find((u) => u.id === id)?.name ?? '' })

/** Substituto do `PostsRepository` sem Postgres. Não faz a busca textual, testada no e2e. */
export class InMemoryPostsRepository implements PostsContract {
  readonly posts: StoredPost[] = []
  readonly likes = new Set<string>()

  constructor(private readonly users: InMemoryUsersRepository) {}

  async create(data: NewPost): Promise<string> {
    const post: StoredPost = { ...data, id: randomUUID(), thumbnailUrl: null, createdAt: new Date() }
    this.posts.push(post)
    return post.id
  }

  async findById(id: string, viewerId?: string): Promise<Post | undefined> {
    const post = this.posts.find((item) => item.id === id)
    return post && this.view(post, viewerId)
  }

  async list({ viewerId }: PostFilters) {
    return { items: this.posts.map((post) => this.view(post, viewerId)), total: this.posts.length }
  }

  async setThumbnail(id: string, thumbnailUrl: string): Promise<void> {
    const post = this.posts.find((item) => item.id === id)
    if (post) post.thumbnailUrl = thumbnailUrl
  }

  async like(postId: string, userId: string): Promise<void> {
    this.likes.add(`${postId}:${userId}`)
  }

  async unlike(postId: string, userId: string): Promise<void> {
    this.likes.delete(`${postId}:${userId}`)
  }

  private view(post: StoredPost, viewerId?: string): Post {
    return {
      ...post,
      author: author(this.users, post.authorId),
      likesCount: [...this.likes].filter((like) => like.startsWith(`${post.id}:`)).length,
      commentsCount: 0,
      likedByMe: this.likes.has(`${post.id}:${viewerId}`),
    }
  }
}

export class InMemoryCommentsRepository implements CommentsContract {
  readonly comments: Comment[] = []

  constructor(private readonly users: InMemoryUsersRepository) {}

  async create(data: NewComment): Promise<string> {
    const comment: Comment = {
      ...data,
      parentId: data.parentId ?? null,
      id: randomUUID(),
      createdAt: new Date(),
      author: author(this.users, data.authorId),
    }
    this.comments.push(comment)
    return comment.id
  }

  async findById(id: string): Promise<Comment | undefined> {
    return this.comments.find((comment) => comment.id === id)
  }

  async listByPost(postId: string): Promise<Comment[]> {
    return this.comments.filter((comment) => comment.postId === postId)
  }
}

/** Guarda em memória as URLs "gravadas", no lugar do disco. */
export class InMemoryThumbnailStorage implements Pick<ThumbnailStorage, 'save' | 'remove'> {
  readonly files = new Set<string>()

  async save(): Promise<string> {
    const url = `/api/uploads/${randomUUID()}.png`
    this.files.add(url)
    return url
  }

  async remove(url: string | null): Promise<void> {
    if (url) this.files.delete(url)
  }
}
