import { Navigate, useNavigate } from 'react-router'
import { PostForm, type PostFormValues } from '../../components/organisms/PostForm'
import { ApiError } from '../../services/auth'
import { postsService } from '../../services/posts'
import { useSession } from '../shared/useSession'

const from = { from: '/publicar' }

/** Publicar um projeto; exige login. */
export function PublishPage() {
  const navigate = useNavigate()
  const isAuthenticated = useSession()

  if (!isAuthenticated) return <Navigate to="/login" replace state={from} />

  const publish = async ({ image, ...data }: PostFormValues) => {
    let id: string
    try {
      ;({ id } = await postsService.create(data))
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) navigate('/login', { state: from })
      throw error
    }

    let notice: string | undefined
    if (image) {
      try {
        await postsService.uploadThumbnail(id, image)
      } catch (error) {
        // O post já existe: reenviar o formulário o duplicaria. Abre o post e avisa.
        const reason = error instanceof Error ? error.message : ''
        notice = `O post foi publicado, mas a imagem não foi enviada. ${reason}`.trim()
      }
    }
    navigate(`/posts/${id}`, { state: notice ? { notice } : null })
  }

  return (
    <>
      <title>Publicar | Code Connect</title>
      <PostForm onSubmit={publish} onDiscard={() => navigate('/feed')} />
    </>
  )
}
