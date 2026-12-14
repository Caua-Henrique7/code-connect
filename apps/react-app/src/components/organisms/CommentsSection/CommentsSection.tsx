import { useState } from 'react'
import { Link } from 'react-router'
import { AuthorBadge } from '../../molecules/AuthorBadge'
import { CommentForm } from '../../molecules/CommentForm'

export interface CommentItem {
  id: string
  body: string
  author: { name: string }
  replies: CommentItem[]
}

export interface CommentsSectionProps {
  comments: CommentItem[]
  isAuthenticated: boolean
  /** `parentId` é o comentário raiz quando é uma resposta. */
  onSubmit: (body: string, parentId?: string) => Promise<void>
  loginState?: unknown
}

const linkClass = 'cursor-pointer rounded text-base font-semibold text-surface outline-none hover:underline focus-visible:ring-2 focus-visible:ring-surface'

function CommentText({ comment }: { comment: CommentItem }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <AuthorBadge name={comment.author.name} tone="dark" />
      <p className="min-w-0 text-base leading-normal wrap-anywhere text-surface">{comment.body}</p>
    </div>
  )
}

function Thread({ comment, isAuthenticated, onSubmit, loginState }: Omit<CommentsSectionProps, 'comments'> & { comment: CommentItem }) {
  const [open, setOpen] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const repliesId = `replies-${comment.id}`

  const reply = async (body: string) => {
    await onSubmit(body, comment.id)
    setReplyingTo(null)
    setOpen(true)
  }

  /** "Responder" de um comentário ou resposta; a resposta sempre entra na conversa do comentário raiz. */
  const replyControls = (target: CommentItem) => (
    <div className="flex flex-col items-start gap-2">
      {isAuthenticated ? (
        <button
          type="button"
          className={linkClass}
          aria-expanded={replyingTo === target.id}
          aria-label={`Responder ${target.author.name}`}
          onClick={() => setReplyingTo(replyingTo === target.id ? null : target.id)}
        >
          Responder
        </button>
      ) : (
        <Link to="/login" state={loginState} aria-label={`Responder ${target.author.name} (entre para responder)`} className={linkClass}>
          Responder
        </Link>
      )}
      {replyingTo === target.id && (
        <div className="w-full">
          <CommentForm label={`Resposta para ${target.author.name}`} submitLabel="Responder" onSubmit={reply} autoFocus />
        </div>
      )}
    </div>
  )

  return (
    <li className="flex flex-col gap-2 py-4">
      <CommentText comment={comment} />
      {replyControls(comment)}

      {comment.replies.length > 0 && (
        <>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={repliesId}
            onClick={() => setOpen(!open)}
            className="flex min-h-6 cursor-pointer items-center gap-2 self-start rounded text-xs text-surface outline-none hover:underline focus-visible:ring-2 focus-visible:ring-surface"
          >
            <span aria-hidden="true" className="h-px w-8 bg-surface" />
            {open ? 'Ocultar respostas' : 'Ver respostas'}
          </button>
          <ul id={repliesId} hidden={!open} className="flex flex-col gap-4 pl-10">
            {comment.replies.map((item) => (
              <li key={item.id} className="flex flex-col gap-2">
                <CommentText comment={item} />
                {replyControls(item)}
              </li>
            ))}
          </ul>
        </>
      )}
    </li>
  )
}

export function CommentsSection({ comments, isAuthenticated, onSubmit, loginState }: CommentsSectionProps) {
  return (
    <section id="comentarios" aria-labelledby="comentarios-title" className="flex flex-col gap-6 rounded-lg bg-field px-4 py-8">
      <h2 id="comentarios-title" className="text-xl leading-normal font-semibold text-surface">
        Comentários
      </h2>

      {isAuthenticated ? (
        <CommentForm label="Escreva um comentário" submitLabel="Comentar" onSubmit={(body) => onSubmit(body)} />
      ) : (
        <p className="text-base text-surface">
          <Link to="/login" state={loginState} className={`${linkClass} underline`}>
            Entre para comentar
          </Link>
        </p>
      )}

      {comments.length === 0 ? (
        <p className="text-base text-surface">Ainda não há comentários.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-surface/30">
          {comments.map((comment) => (
            <Thread key={comment.id} comment={comment} isAuthenticated={isAuthenticated} onSubmit={onSubmit} loginState={loginState} />
          ))}
        </ul>
      )}
    </section>
  )
}
