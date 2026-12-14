import { api, API_URL } from './http'

export interface Author {
  id: string
  name: string
}

/** `PostSummaryDto` da API. */
export interface PostSummary {
  id: string
  title: string
  description: string
  tags: string[]
  thumbnailUrl: string | null
  createdAt: string
  author: Author
  likesCount: number
  commentsCount: number
  likedByMe: boolean
}

export interface PostDetail extends PostSummary {
  code: string | null
}

export interface PostPage {
  data: PostSummary[]
  meta: { page: number; limit: number; total: number; totalPages: number }
}

/** `CommentDto` da API. */
export interface CommentData {
  id: string
  body: string
  createdAt: string
  author: Author
  parentId: string | null
  replies: CommentData[]
}

export type PostSort = 'recent' | 'popular'

export interface ListPostsParams {
  q: string
  tags: string[]
  sort: PostSort
  page: number
}

export interface NewPostData {
  title: string
  description: string
  code: string
  tags: string[]
}

export const PAGE_SIZE = 12

/** A API devolve caminhos como `/api/uploads/x.png`; com `VITE_API_URL` absoluto, a imagem vem daquele servidor. */
export function resolveAssetUrl(url: string | null, apiUrl: string = API_URL): string | null {
  if (!url || !/^https?:\/\//.test(apiUrl)) return url
  return new URL(url, apiUrl).href
}

const withAssets = <T extends PostSummary>(post: T): T => ({ ...post, thumbnailUrl: resolveAssetUrl(post.thumbnailUrl) })

export const postsService = {
  async list({ q, tags, sort, page }: ListPostsParams): Promise<PostPage> {
    const { data } = await api.get<PostPage>('/posts', {
      params: { q: q || undefined, tags: tags.length > 0 ? tags.join(',') : undefined, sort, page, limit: PAGE_SIZE },
    })
    return { ...data, data: data.data.map(withAssets) }
  },

  async get(id: string): Promise<PostDetail> {
    const { data } = await api.get<PostDetail>(`/posts/${encodeURIComponent(id)}`)
    return withAssets(data)
  },

  async create({ title, description, code, tags }: NewPostData): Promise<PostDetail> {
    const { data } = await api.post<PostDetail>('/posts', { title, description, code: code || undefined, tags })
    return data
  },

  async uploadThumbnail(id: string, file: File): Promise<void> {
    const form = new FormData()
    form.append('thumbnail', file)
    // Sem este header, o axios converteria o FormData em JSON por causa do `Content-Type` padrão do cliente.
    await api.put(`/posts/${id}/thumbnail`, form, { headers: { 'Content-Type': 'multipart/form-data' } })
  },

  async like(id: string): Promise<void> {
    await api.put(`/posts/${id}/likes/me`)
  },

  async unlike(id: string): Promise<void> {
    await api.delete(`/posts/${id}/likes/me`)
  },

  async listComments(postId: string): Promise<CommentData[]> {
    const { data } = await api.get<CommentData[]>(`/posts/${encodeURIComponent(postId)}/comments`)
    return data
  },

  async createComment(postId: string, body: string, parentId?: string): Promise<CommentData> {
    const { data } = await api.post<CommentData>(`/posts/${postId}/comments`, { body, parentId })
    return data
  },
}
