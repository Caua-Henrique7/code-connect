import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { ApiError } from '../../services/auth'
import { postsService, type PostSummary } from '../../services/posts'
import { loginState } from './returnTo'

type Change = (post: PostSummary) => PostSummary

const setLiked =
  (liked: boolean): Change =>
  (post) =>
    post.likedByMe === liked ? post : { ...post, likedByMe: liked, likesCount: post.likesCount + (liked ? 1 : -1) }

/**
 * Curte ou descurte mostrando o resultado na hora, e desfaz se a API recusar.
 * `update` aplica a mudança ao post na lista ou no detalhe.
 */
export function useLikeToggle(update: (id: string, change: Change) => void, onError: (message: string) => void) {
  const navigate = useNavigate()
  const location = useLocation()
  const pending = useRef(new Set<string>())

  return async ({ id, likedByMe }: PostSummary) => {
    if (pending.current.has(id)) return
    pending.current.add(id)
    onError('')
    update(id, setLiked(!likedByMe))
    try {
      await (likedByMe ? postsService.unlike(id) : postsService.like(id))
    } catch (error) {
      update(id, setLiked(likedByMe))
      if (error instanceof ApiError && error.status === 401) navigate('/login', { state: loginState(location) })
      else onError(error instanceof Error ? error.message : 'Não foi possível curtir o post.')
    } finally {
      pending.current.delete(id)
    }
  }
}
