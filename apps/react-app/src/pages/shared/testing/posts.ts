import type { CommentData, PostDetail, PostPage } from '../../../services/posts'

/** Dados de exemplo para os testes das páginas. */
export const makePost = (changes: Partial<PostDetail> = {}): PostDetail => ({
  id: '1',
  title: 'Kit de botões',
  description: 'Botões acessíveis',
  tags: ['react'],
  thumbnailUrl: null,
  createdAt: '2026-12-12T13:00:00.000Z',
  author: { id: 'u1', name: 'Júlio Ramos' },
  likesCount: 2,
  commentsCount: 0,
  likedByMe: false,
  code: null,
  ...changes,
})

export const makePage = (data: PostDetail[], changes: Partial<PostPage['meta']> = {}): PostPage => ({
  data,
  meta: { page: 1, limit: 12, total: data.length, totalPages: data.length ? 1 : 0, ...changes },
})

export const makeComment = (changes: Partial<CommentData> = {}): CommentData => ({
  id: 'c1',
  body: 'Muito bom!',
  createdAt: '2026-12-12T13:00:00.000Z',
  author: { id: 'u2', name: 'Márcia' },
  parentId: null,
  replies: [],
  ...changes,
})
