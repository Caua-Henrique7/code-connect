import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '../../../lib/cn'
import { Icon, type IconName } from '../../atoms/Icon'

const action =
  'flex min-w-6 cursor-pointer flex-col items-center gap-1 rounded text-base text-field outline-none transition hover:text-accent focus-visible:ring-2 focus-visible:ring-accent'

function Content({ icon, children }: { icon: IconName; children?: ReactNode }) {
  return (
    <>
      <Icon name={icon} className="size-6" />
      {children}
    </>
  )
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

export interface PostActionsProps {
  /** Caminho do post, usado no link de comentários e no compartilhamento. */
  postPath: string
  title: string
  likesCount: number
  commentsCount: number
  liked: boolean
  isAuthenticated: boolean
  onToggleLike: () => void
  /** `state` do link para o login, para voltar à tela atual. */
  loginState?: unknown
}

export function PostActions({
  postPath,
  title,
  likesCount,
  commentsCount,
  liked,
  isAuthenticated,
  onToggleLike,
  loginState,
}: PostActionsProps) {
  const [feedback, setFeedback] = useState('')
  const likes = plural(likesCount, 'curtida', 'curtidas')

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(''), 4000)
    return () => clearTimeout(timer)
  }, [feedback])

  const share = async () => {
    const url = new URL(postPath, window.location.origin).href
    try {
      if (navigator.share) await navigator.share({ title, url })
      else {
        await navigator.clipboard.writeText(url)
        setFeedback('Link copiado!')
      }
    } catch (error) {
      // Fechar a janela de compartilhamento não é uma falha.
      if (!(error instanceof DOMException && error.name === 'AbortError')) setFeedback('Não foi possível compartilhar.')
    }
  }

  return (
    <div className="flex items-start gap-4">
      {isAuthenticated ? (
        <button type="button" aria-pressed={liked} aria-label={`Curtir, ${likes}`} onClick={onToggleLike} className={cn(action, liked && 'text-accent')}>
          <Content icon="code">{likesCount}</Content>
        </button>
      ) : (
        <Link to="/login" state={loginState} aria-label={`Entre para curtir, ${likes}`} className={action}>
          <Content icon="code">{likesCount}</Content>
        </Link>
      )}
      <button type="button" aria-label="Compartilhar" onClick={share} className={action}>
        <Content icon="share" />
      </button>
      <Link to={`${postPath}#comentarios`} aria-label={plural(commentsCount, 'comentário', 'comentários')} className={action}>
        <Content icon="chat">{commentsCount}</Content>
      </Link>
      <span role="status" className="self-center text-base text-accent">
        {feedback}
      </span>
    </div>
  )
}
