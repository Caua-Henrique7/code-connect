import { Inject, Injectable } from '@nestjs/common'
import { asc, eq } from 'drizzle-orm'
import { DATABASE, type Database } from '../database/database'
import { comments, users } from '../database/schema'
import { isUuid } from '../common/uuid'
import type { Comment, NewComment } from './post.entity'

/** Persiste os comentários no Postgres. */
@Injectable()
export class CommentsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(data: NewComment): Promise<string> {
    const [comment] = await this.db.insert(comments).values(data).returning({ id: comments.id })
    return comment.id
  }

  async findById(id: string): Promise<Comment | undefined> {
    if (!isUuid(id)) return undefined
    const [comment] = await this.select().where(eq(comments.id, id)).limit(1)
    return comment
  }

  /** Todos os comentários do post, raiz e respostas, do mais antigo para o mais novo. */
  listByPost(postId: string): Promise<Comment[]> {
    return this.select().where(eq(comments.postId, postId)).orderBy(asc(comments.createdAt), asc(comments.id))
  }

  private select() {
    return this.db
      .select({
        id: comments.id,
        postId: comments.postId,
        authorId: comments.authorId,
        parentId: comments.parentId,
        body: comments.body,
        createdAt: comments.createdAt,
        author: { id: users.id, name: users.name },
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.authorId))
  }
}
