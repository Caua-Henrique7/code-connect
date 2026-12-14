import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '../../components/atoms/Button'
import { Heading } from '../../components/atoms/Heading'
import { TextLink } from '../../components/atoms/TextLink'
import { CodeBlock } from '../../components/organisms/CodeBlock'
import { CommentsSection } from '../../components/organisms/CommentsSection'
import { PostCard } from '../../components/organisms/PostCard'
import { ApiError } from '../../services/auth'
import { postsService, type CommentData, type PostDetail } from '../../services/posts'
import { loginState } from '../shared/returnTo'
import { useLikeToggle } from '../shared/useLikeToggle'
import { useSession } from '../shared/useSession'

type State =
  | { id: string; status: 'ready'; post: PostDetail; comments: CommentData[] }
  | { id: string; status: 'error'; message: string; notFound: boolean }

const addComment = (comments: CommentData[], added: CommentData) =>
  added.parentId
    ? comments.map((root) => (root.id === added.parentId ? { ...root, replies: [...root.replies, added] } : root))
    : [...comments, added]

/** Detalhe de um post, com o código e os comentários. A leitura é pública. */
export function PostPage() {
  const { id = '' } = useParams()
  const isAuthenticated = useSession()
  const location = useLocation()
  const navigate = useNavigate()
  const [state, setState] = useState<State | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [actionError, setActionError] = useState('')
  // Aviso deixado pela tela de publicar (ex.: o post foi criado, mas a imagem falhou).
  const notice = (location.state as { notice?: string } | null)?.notice

  useEffect(() => {
    let active = true
    Promise.all([postsService.get(id), postsService.listComments(id)]).then(
      ([post, comments]) => {
        if (active) setState({ id, status: 'ready', post, comments })
      },
      (error: unknown) => {
        if (!active) return
        const notFound = error instanceof ApiError && error.status === 404
        setState({ id, status: 'error', message: error instanceof Error ? error.message : 'Não foi possível carregar o post.', notFound })
      },
    )
    return () => {
      active = false
    }
  }, [id, isAuthenticated, attempt])

  const current = state?.id === id ? state : null
  const ready = current?.status === 'ready'

  // O roteador não rola até a âncora, e os comentários só existem depois de carregar.
  useEffect(() => {
    if (ready && location.hash === '#comentarios') document.getElementById('comentarios')?.scrollIntoView?.()
  }, [ready, location.hash])

  const toggleLike = useLikeToggle(
    (postId, change) =>
      setState((value) =>
        value?.status === 'ready' && value.id === postId ? { ...value, post: { ...value.post, ...change(value.post) } } : value,
      ),
    setActionError,
  )

  const submitComment = async (body: string, parentId?: string) => {
    try {
      const added = await postsService.createComment(id, body, parentId)
      setState((value) =>
        value?.status === 'ready' && value.id === id
          ? { ...value, comments: addComment(value.comments, added), post: { ...value.post, commentsCount: value.post.commentsCount + 1 } }
          : value,
      )
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) navigate('/login', { state: loginState(location) })
      throw error
    }
  }

  if (!current) {
    return (
      <>
        <title>Post | Code Connect</title>
        <p role="status" className="text-center text-muted">
          Carregando o post…
        </p>
      </>
    )
  }

  if (current.status === 'error') {
    return (
      <div className="flex flex-col items-center gap-4">
        <title>Post | Code Connect</title>
        <Heading>{current.notFound ? 'Post não encontrado' : 'Post'}</Heading>
        {!current.notFound && (
          <>
            <p role="alert" className="text-danger">
              {current.message}
            </p>
            <Button
              variant="outline"
              className="sm:w-auto"
              onClick={() => {
                setState(null)
                setAttempt((n) => n + 1)
              }}
            >
              Tentar novamente
            </Button>
          </>
        )}
        <TextLink to="/feed">Voltar ao feed</TextLink>
      </div>
    )
  }

  const { post, comments } = current

  return (
    <div className="flex flex-col gap-10">
      <title>{`${post.title} | Code Connect`}</title>
      <div className="flex flex-col gap-6">
        {[notice, actionError].filter(Boolean).map((text) => (
          <p key={text} role="alert" className="text-center text-danger">
            {text}
          </p>
        ))}
        <PostCard
          post={post}
          variant="detail"
          isAuthenticated={isAuthenticated}
          onToggleLike={() => toggleLike(post)}
          onTagClick={(tag) => navigate(`/feed?${new URLSearchParams({ tags: tag })}`)}
          loginState={loginState(location)}
        />
        {post.code && <CodeBlock code={post.code} />}
      </div>
      <CommentsSection
        key={post.id}
        comments={comments}
        isAuthenticated={isAuthenticated}
        onSubmit={submitComment}
        loginState={loginState(location)}
      />
    </div>
  )
}
