import type { Page } from '@playwright/test'

const user = { id: '1', name: 'Maria Silva', email: 'maria@exemplo.com', createdAt: '2026-12-12T13:00:00.000Z' }
const session = { accessToken: 'token-a11y', tokenType: 'Bearer', expiresIn: 3600 }

/**
 * Responde às chamadas para `/api` com sucesso, para auditar os estados da tela sem depender da API rodando.
 */
export async function mockAuthApi(page: Page) {
  await page.route('**/api/users', (route) => route.fulfill({ status: 201, json: user }))
  await page.route('**/api/sessions', (route) => route.fulfill({ status: 200, json: session }))
  await page.route('**/api/users/me', (route) => route.fulfill({ status: 200, json: user }))
}

/** Simula uma sessão já aberta (token salvo), para abrir telas que exigem login. */
export async function signIn(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem('code-connect:token', 'token-a11y'))
}

/** Faz `GET /users/me` falhar como um erro do servidor. */
export async function mockProfileError(page: Page) {
  await page.route('**/api/users/me', (route) =>
    route.fulfill({ status: 500, json: { statusCode: 500, message: 'Não foi possível carregar seus dados.' } }),
  )
}

const post = {
  id: '1',
  title: 'Kit de interface em tons pastel',
  description: 'Telas de login, pagamento e avaliação montadas com os mesmos componentes, pensadas para um app de serviços.',
  tags: ['react', 'front-end'],
  thumbnailUrl: encodeURI('/IMG_1 - Mobile.png'),
  createdAt: '2026-12-12T13:00:00.000Z',
  author: { id: '1', name: 'Júlio Ramos' },
  likesCount: 12,
  commentsCount: 2,
  likedByMe: false,
}

/** Sem imagem, para auditar também o placeholder. */
const postWithoutImage = { ...post, id: '2', title: 'Componentes neumórficos', thumbnailUrl: null, commentsCount: 0 }

const comments = [
  {
    id: 'c1',
    body: 'Achei muito bom seu código, parabéns!',
    createdAt: post.createdAt,
    author: { id: '2', name: 'Márcia Alves' },
    parentId: null,
    replies: [
      { id: 'c2', body: 'Obrigado!', createdAt: post.createdAt, author: post.author, parentId: 'c1', replies: [] },
    ],
  },
]

/** Feed (dois posts, ou nenhum quando há busca), detalhe e comentários. */
export async function mockPostsApi(page: Page) {
  await page.route(/\/api\/posts(\?.*)?$/, (route) => {
    const data = new URL(route.request().url()).searchParams.has('q') ? [] : [post, postWithoutImage]
    return route.fulfill({ status: 200, json: { data, meta: { page: 1, limit: 12, total: data.length, totalPages: 1 } } })
  })
  await page.route(/\/api\/posts\/1$/, (route) => route.fulfill({ status: 200, json: { ...post, code: 'const soma = (a, b) => a + b' } }))
  await page.route(/\/api\/posts\/1\/comments$/, (route) => route.fulfill({ status: 200, json: comments }))
}
