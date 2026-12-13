import { useState } from 'react'
import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { LoginForm, type LoginFormValues } from '../../components/organisms/LoginForm'
import { AuthSwitchPrompt } from '../../components/organisms/AuthSwitchPrompt'
import { SocialLogin } from '../../components/organisms/SocialLogin'
import { AuthTemplate } from '../../components/templates/AuthTemplate'
import { authService, type AuthProviderId } from '../../services/auth'
import { socialProviders } from '../shared/socialProviders'
import { useSocialAuth } from '../shared/useSocialAuth'

const banner = {
  src: encodeURI('/IMG_1 - Mobile.png'),
  alt: 'Mulher sorrindo enquanto programa em um notebook, cercada por telas com código verde',
}

export function LoginPage() {
  const [status, setStatus] = useState<string | null>(null)
  const social = useSocialAuth((user) => setStatus(`Login realizado com ${user.identifier}.`))

  const handleSubmit = async (values: LoginFormValues) => {
    setStatus(null)
    social.clearError()
    const { user } = await authService.login(values)
    setStatus(`Login realizado como ${user.identifier}.`)
  }

  const handleSocial = (provider: AuthProviderId) => {
    setStatus(null)
    return social.select(provider)
  }

  return (
    <AuthTemplate banner={banner}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-8">
          <header className="mb-2 flex flex-col gap-6">
            <Heading>Login</Heading>
            <Text variant="lead">Boas-vindas! Faça seu login.</Text>
          </header>

          <LoginForm onSubmit={handleSubmit} />

          <SocialLogin providers={socialProviders} onSelect={handleSocial} disabled={social.pending} />

          {social.error && (
            <p role="alert" className="text-center text-sm text-danger">
              {social.error}
            </p>
          )}

          {status && (
            <p role="status" className="text-center text-accent">
              {status}
            </p>
          )}
        </div>

        <AuthSwitchPrompt question="Ainda não tem conta?" linkLabel="Crie seu cadastro!" to="/cadastro" />
      </div>
    </AuthTemplate>
  )
}
