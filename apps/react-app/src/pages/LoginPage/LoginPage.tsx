import { useState } from 'react'
import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { LoginForm, type LoginFormValues } from '../../components/organisms/LoginForm'
import { AuthSwitchPrompt } from '../../components/organisms/AuthSwitchPrompt'
import { SocialLogin, type SocialProvider } from '../../components/organisms/SocialLogin'
import { AuthTemplate } from '../../components/templates/AuthTemplate'
import { authService, type AuthProviderId } from '../../services/auth'

const banner = {
  src: encodeURI('/IMG_1 - Mobile.png'),
  alt: 'Mulher sorrindo enquanto programa em um notebook, cercada por telas com código verde',
}

const socialProviders: SocialProvider<AuthProviderId>[] = [
  { id: 'github', label: 'Github', iconSrc: '/Github.svg' },
  { id: 'google', label: 'Gmail', iconSrc: '/Google.svg' },
]

export function LoginPage() {
  const [status, setStatus] = useState<string | null>(null)
  const [socialError, setSocialError] = useState<string | null>(null)
  const [socialPending, setSocialPending] = useState(false)

  const handleSubmit = async (values: LoginFormValues) => {
    setStatus(null)
    setSocialError(null)
    const { user } = await authService.login(values)
    setStatus(`Login realizado como ${user.identifier}.`)
  }

  const handleSocial = async (provider: AuthProviderId) => {
    setStatus(null)
    setSocialError(null)
    setSocialPending(true)
    try {
      const { user } = await authService.loginWithProvider(provider)
      setStatus(`Login realizado com ${user.identifier}.`)
    } catch (error) {
      setSocialError(error instanceof Error ? error.message : 'Não foi possível entrar com essa conta.')
    } finally {
      setSocialPending(false)
    }
  }

  return (
    <AuthTemplate banner={banner}>
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-6">
          <Heading>Login</Heading>
          <Text variant="lead">Boas-vindas! Faça seu login.</Text>
        </header>

        <LoginForm onSubmit={handleSubmit} />

        <SocialLogin providers={socialProviders} onSelect={handleSocial} disabled={socialPending} />

        {socialError && (
          <p role="alert" className="text-center text-sm text-danger">
            {socialError}
          </p>
        )}

        {status && (
          <p role="status" className="text-center text-accent">
            {status}
          </p>
        )}

        <AuthSwitchPrompt question="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" />
      </div>
    </AuthTemplate>
  )
}
