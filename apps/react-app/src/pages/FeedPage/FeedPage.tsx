import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { FeedFilters } from '../../components/organisms/FeedFilters'
import { PostCard } from '../../components/organisms/PostCard'
import { PostGrid } from '../../components/organisms/PostGrid'
import { SortTabs } from '../../components/molecules/SortTabs'
import { postsService, type PostSort, type PostSummary } from '../../services/posts'
import { loginState } from '../shared/returnTo'
import { useLikeToggle } from '../shared/useLikeToggle'
import { useSession } from '../shared/useSession'

const SUGGESTED_TAGS = ['front-end', 'react', 'acessibilidade']
const SEARCH_DELAY_MS = 300

interface Result {
  /** Filtros a que o resultado corresponde. */
  key: string
  posts: PostSummary[]
  page: number
  totalPages: number
  total: number | null
  error?: string
}

const message = (error: unknown) => (error instanceof Error ? error.message : 'Não foi possível carregar os posts.')

type FilterName = 'q' | 'tags' | 'sort'

/** Cópia dos parâmetros da URL com um filtro trocado; vazio, ele sai da URL. */
function withParam(params: URLSearchParams, name: FilterName, value: string) {
  const next = new URLSearchParams(params)
  if (value) next.set(name, value)
  else next.delete(name)
  return next
}

/** Feed público. Busca, tags e ordenação ficam na URL, então um filtro pode ser compartilhado. */
export function FeedPage() {
  const isAuthenticated = useSession()
  const location = useLocation()
  const [params, setParams] = useSearchParams()

  const q = params.get('q') ?? ''
  const tags = (params.get('tags') ?? '').split(',').filter(Boolean)
  const sort: PostSort = params.get('sort') === 'popular' ? 'popular' : 'recent'
  // Entrar ou sair muda o `likedByMe`, então a sessão também faz parte da chave.
  const key = JSON.stringify([q, tags, sort, isAuthenticated])

  const [result, setResult] = useState<Result | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [actionError, setActionError] = useState('')
  const [search, setSearch] = useState(q)
  const [syncedQ, setSyncedQ] = useState(q)

  // A URL mudou por fora do campo (voltar do navegador, link): o campo acompanha.
  if (syncedQ !== q) {
    setSyncedQ(q)
    if (search.trim() !== q) setSearch(q)
  }

  const setFilter = (name: FilterName, value: string) => setParams((current) => withParam(current, name, value))

  // Espera a digitação parar antes de buscar.
  useEffect(() => {
    const term = search.trim()
    if (term === q) return
    const timer = setTimeout(() => setParams((current) => withParam(current, 'q', term), { replace: true }), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [search, q, setParams])

  useEffect(() => {
    let active = true
    // Os filtros saem da própria chave, para o efeito depender só dela.
    const [q, tags, sort] = JSON.parse(key) as [string, string[], PostSort]
    postsService.list({ q, tags, sort, page: 1 }).then(
      ({ data, meta }) => {
        if (active) setResult({ key, posts: data, page: 1, totalPages: meta.totalPages, total: meta.total })
      },
      (error: unknown) => {
        if (active) setResult({ key, posts: [], page: 1, totalPages: 0, total: null, error: message(error) })
      },
    )
    return () => {
      active = false
    }
  }, [key, attempt])

  const loading = result?.key !== key

  const loadMore = async () => {
    if (!result) return
    setLoadingMore(true)
    setActionError('')
    try {
      const { data, meta } = await postsService.list({ q, tags, sort, page: result.page + 1 })
      setResult((current) => {
        if (current?.key !== key) return current
        // Um post publicado nesse meio-tempo empurra os outros: não repete os que já estão na tela.
        const posts = [...current.posts, ...data.filter(({ id }) => !current.posts.some((post) => post.id === id))]
        return { ...current, posts, page: meta.page, totalPages: meta.totalPages, total: meta.total }
      })
    } catch (error) {
      setActionError(message(error))
    } finally {
      setLoadingMore(false)
    }
  }

  const toggleLike = useLikeToggle(
    (id, change) =>
      setResult((current) => current && { ...current, posts: current.posts.map((post) => (post.id === id ? change(post) : post)) }),
    setActionError,
  )

  const addTag = (tag: string) => {
    if (!tags.includes(tag)) setFilter('tags', [...tags, tag].join(','))
  }

  const clear = () => {
    setSearch('')
    setParams((current) => {
      const next = new URLSearchParams(current)
      next.delete('q')
      next.delete('tags')
      return next
    })
  }

  return (
    <div className="flex flex-col gap-14">
      <title>Feed | Code Connect</title>
      <h1 className="sr-only">Feed</h1>

      <FeedFilters
        search={search}
        onSearchChange={setSearch}
        tags={tags}
        suggestions={SUGGESTED_TAGS}
        onAddTag={addTag}
        onRemoveTag={(tag) => setFilter('tags', tags.filter((item) => item !== tag).join(','))}
        onClear={clear}
      />

      <div className="flex flex-col gap-8">
        <SortTabs value={sort} onChange={(value) => setFilter('sort', value === 'recent' ? '' : value)} />

        {actionError && (
          <p role="alert" className="text-center text-danger">
            {actionError}
          </p>
        )}

        <PostGrid
          loading={loading}
          total={result?.total ?? null}
          error={loading ? undefined : result?.error}
          onRetry={() => {
            setResult(null)
            setAttempt((n) => n + 1)
          }}
          hasMore={result !== null && result.page < result.totalPages}
          loadingMore={loadingMore}
          onLoadMore={loadMore}
        >
          {result?.posts.map((post) => (
            <li key={post.id} className="min-w-0">
              <PostCard
                post={post}
                isAuthenticated={isAuthenticated}
                onToggleLike={() => toggleLike(post)}
                onTagClick={addTag}
                loginState={loginState(location)}
              />
            </li>
          ))}
        </PostGrid>
      </div>
    </div>
  )
}
