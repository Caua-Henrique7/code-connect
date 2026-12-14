import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { Button } from '../../components/atoms/Button'
import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { TextLink } from '../../components/atoms/TextLink'
import { ProfileCard } from '../../components/organisms/ProfileCard'
import { ProfileTemplate } from '../../components/templates/ProfileTemplate'
import { cn } from '../../lib/cn'
import { ApiError, authService, type ApiUser } from '../../services/auth'

type ProfileState =
  | { status: 'loading' }
  | { status: 'ready'; user: ApiUser }
  | { status: 'error'; message: string }
  | { status: 'unauthenticated' }

const firstName = (name: string) => name.trim().split(/\s+/)[0]

/** Página da pessoa logada: busca os dados em `GET /users/me`. Sem sessão válida, volta para o login. */
export function ProfilePage() {
  const navigate = useNavigate()
  const [state, setState] = useState<ProfileState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    let active = true
    authService.getCurrentUser().then(
      (user) => {
        if (active) setState({ status: 'ready', user })
      },
      (error: unknown) => {
        if (!active) return
        // Sem token (Error comum) ou token recusado (401): a sessão acabou. Outras falhas podem ser tentadas de novo.
        if (error instanceof ApiError && error.status !== 401) setState({ status: 'error', message: error.message })
        else setState({ status: 'unauthenticated' })
      },
    )
    return () => {
      active = false
    }
  }, [attempt])

  // Quem chega pelo login ou cadastro tem o foco levado ao título, em vez de ele se perder no <body>.
  useEffect(() => {
    if (state.status === 'ready') headingRef.current?.focus()
  }, [state.status])

  if (state.status === 'unauthenticated') return <Navigate to="/login" replace />

  const retry = () => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }

  const logout = () => {
    authService.logout()
    navigate('/login', { replace: true })
  }

  return (
    <ProfileTemplate>
      <title>Perfil | Code Connect</title>

      {state.status === 'ready' ? (
        <>
          <header className="flex flex-col gap-4">
            <Heading ref={headingRef} tabIndex={-1} className="outline-none">
              Olá, {firstName(state.user.name)}!
            </Heading>
            <Text variant="lead">Boas-vindas ao Code Connect. Estes são os dados da sua conta.</Text>
          </header>
          <ProfileCard {...state.user} onLogout={logout} />
        </>
      ) : (
        <>
          <Heading>Perfil</Heading>
          {state.status === 'error' && (
            <div className="flex flex-col gap-4">
              <p role="alert" className="text-danger">
                {state.message}
              </p>
              <Button onClick={retry}>Tentar novamente</Button>
            </div>
          )}
        </>
      )}

      <TextLink to="/feed" className="self-center">
        Ir para o feed
      </TextLink>

      {/* A região viva fica sempre na página (para ser anunciada); só aparece enquanto carrega. */}
      <p role="status" className={cn('text-muted', state.status !== 'loading' && 'sr-only')}>
        {state.status === 'loading' ? 'Carregando seus dados…' : ''}
      </p>
    </ProfileTemplate>
  )
}
