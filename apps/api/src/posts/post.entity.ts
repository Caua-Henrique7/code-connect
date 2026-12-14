import type { comments, posts } from '../database/schema'

export interface Author {
  id: string
  name: string
}

type PostRow = typeof posts.$inferSelect

/** Post com o autor e os dados de interação de quem está lendo. */
export type Post = Omit<PostRow, 'searchVector'> & {
  author: Author
  likesCount: number
  commentsCount: number
  likedByMe: boolean
}

export type NewPost = Pick<PostRow, 'authorId' | 'title' | 'description' | 'code' | 'tags'>

export type Comment = typeof comments.$inferSelect & { author: Author }

export type NewComment = Pick<typeof comments.$inferSelect, 'postId' | 'authorId' | 'parentId' | 'body'>

export type PostSort = 'recent' | 'popular'

export interface PostFilters {
  q?: string
  tags?: string[]
  sort: PostSort
  page: number
  limit: number
  /** Quem está lendo, para preencher `likedByMe`. */
  viewerId?: string
}
