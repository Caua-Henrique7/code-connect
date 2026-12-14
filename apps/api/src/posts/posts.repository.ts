import { Inject, Injectable } from '@nestjs/common'
import { and, arrayContains, desc, eq, type SQL, sql } from 'drizzle-orm'
import { DATABASE, type Database } from '../database/database'
import { comments, postLikes, posts, users } from '../database/schema'
import { isUuid } from '../common/uuid'
import type { NewPost, Post, PostFilters } from './post.entity'
import { searchQuery, searchTerms } from './search'

// Estas subqueries dependem do join com `users`: sem join, o Drizzle omite o nome da tabela nas colunas.
const likesCount = sql<number>`(select count(*)::int from ${postLikes} where ${postLikes.postId} = ${posts.id})`
const commentsCount = sql<number>`(select count(*)::int from ${comments} where ${comments.postId} = ${posts.id})`

const likedBy = (userId: string | undefined) =>
  userId && isUuid(userId)
    ? sql<boolean>`exists (select 1 from ${postLikes} where ${postLikes.postId} = ${posts.id} and ${postLikes.userId} = ${userId})`
    : sql<boolean>`false`

/** Persiste os posts e as curtidas no Postgres. */
@Injectable()
export class PostsRepository {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  async create(data: NewPost): Promise<string> {
    const [post] = await this.db.insert(posts).values(data).returning({ id: posts.id })
    return post.id
  }

  async findById(id: string, viewerId?: string): Promise<Post | undefined> {
    if (!isUuid(id)) return undefined
    const [post] = await this.select(viewerId).where(eq(posts.id, id)).limit(1)
    return post
  }

  async list({ q, tags, sort, page, limit, viewerId }: PostFilters): Promise<{ items: Post[]; total: number }> {
    const where = this.filters(q, tags)
    const order: SQL[] = sort === 'popular' ? [desc(likesCount)] : []
    const [items, [{ total }]] = await Promise.all([
      this.select(viewerId)
        .where(where)
        // O id desempata, para a paginação não repetir nem pular posts criados no mesmo instante.
        .orderBy(...order, desc(posts.createdAt), desc(posts.id))
        .limit(limit)
        .offset((page - 1) * limit),
      this.db.select({ total: sql<number>`count(*)::int` }).from(posts).where(where),
    ])
    return { items, total }
  }

  async setThumbnail(id: string, thumbnailUrl: string): Promise<void> {
    await this.db.update(posts).set({ thumbnailUrl }).where(eq(posts.id, id))
  }

  async like(postId: string, userId: string): Promise<void> {
    await this.db.insert(postLikes).values({ postId, userId }).onConflictDoNothing()
  }

  async unlike(postId: string, userId: string): Promise<void> {
    await this.db.delete(postLikes).where(and(eq(postLikes.postId, postId), eq(postLikes.userId, userId)))
  }

  private filters(q: string | undefined, tags: string[] | undefined): SQL | undefined {
    const terms = q ? searchTerms(q) : []
    return and(
      terms.length > 0 ? sql`${posts.searchVector} @@ (${searchQuery(terms)})` : undefined,
      tags?.length ? arrayContains(posts.tags, tags) : undefined,
    )
  }

  private select(viewerId: string | undefined) {
    return this.db
      .select({
        id: posts.id,
        authorId: posts.authorId,
        title: posts.title,
        description: posts.description,
        code: posts.code,
        tags: posts.tags,
        thumbnailUrl: posts.thumbnailUrl,
        createdAt: posts.createdAt,
        author: { id: users.id, name: users.name },
        likesCount,
        commentsCount,
        likedByMe: likedBy(viewerId),
      })
      .from(posts)
      .innerJoin(users, eq(users.id, posts.authorId))
  }
}
