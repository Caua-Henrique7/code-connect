import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import { Button } from '../../atoms/Button'

export interface PostGridProps {
  /** Um `<li>` por post. */
  children: ReactNode
  loading: boolean
  /** Quantos posts casam com os filtros; `null` enquanto não se sabe. */
  total: number | null
  error?: string
  onRetry: () => void
  hasMore: boolean
  loadingMore: boolean
  onLoadMore: () => void
}

/** Grade de posts com os estados de carregamento, vazio, erro e "Carregar mais". */
export function PostGrid({ children, loading, total, error, onRetry, hasMore, loadingMore, onLoadMore }: PostGridProps) {
  const empty = !loading && total === 0
  const status = loading ? 'Carregando posts…' : empty ? 'Nenhum post encontrado.' : total === null ? '' : `${total} posts encontrados`

  return (
    <div className="flex flex-col gap-6">
      {/* A região viva fica sempre na página (para ser anunciada); só aparece enquanto carrega ou sem resultados. */}
      <p role="status" className={cn('text-center text-muted', !loading && !empty && 'sr-only')}>
        {error ? '' : status}
      </p>

      {error && (
        <div className="flex flex-col items-center gap-4">
          <p role="alert" className="text-danger">
            {error}
          </p>
          <Button variant="outline" onClick={onRetry} className="sm:w-auto">
            Tentar novamente
          </Button>
        </div>
      )}

      <ul aria-busy={loading} className="grid gap-6 md:grid-cols-2">
        {children}
      </ul>

      {hasMore && !loading && (
        <div className="flex justify-center">
          <Button variant="outline" onClick={onLoadMore} disabled={loadingMore} className="sm:w-auto">
            {loadingMore ? 'Carregando...' : 'Carregar mais'}
          </Button>
        </div>
      )}
    </div>
  )
}
