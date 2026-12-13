import { useState } from 'react'
import { Heading } from '../../components/atoms/Heading'
import { Text } from '../../components/atoms/Text'
import { AuthSwitchPrompt } from '../../components/organisms/AuthSwitchPrompt'
import { SignupForm, type SignupFormValues } from '../../components/organisms/SignupForm'
import { SocialLogin } from '../../components/organisms/SocialLogin'
import { AuthTemplate } from '../../components/templates/AuthTemplate'
import { authService, type AuthProviderId } from '../../services/auth'
import { socialProviders } from '../shared/socialProviders'
import { useSocialAuth } from '../shared/useSocialAuth'

const banner = {
  src: encodeURI('/IMG_2 - Mobile.png'),
  alt: 'Mulher de óculos programando diante de um notebook, cercada por telas com código verde',
}

export function SignupPage() {
  const [status, setStatus] = useState<string | null>(null)
  const social = useSocialAuth((user) => setStatus(`Cadastro realizado com ${user.identifier}.`))

  const handleSubmit = async (values: SignupFormValues) => {
    setStatus(null)
    social.clearError()
    const { user } = await authService.register(values)
    setStatus(`Cadastro realizado! Boas-vindas, ${user.identifier}.`)
  }

  const handleSocial = (provider: AuthProviderId) => {
    setStatus(null)
    return social.select(provider)
  }

  return (
    <AuthTemplate banner={banner}>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-8">
          <header className="flex flex-col gap-6">
            <Heading>Cadastro</Heading>
            <Text variant="lead">Olá! Preencha seus dados.</Text>
          </header>

          <SignupForm onSubmit={handleSubmit} />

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

        <AuthSwitchPrompt question="Já tem conta?" linkLabel="Faça seu login!" to="/login" icon="login" align="start" />
      </div>
    </AuthTemplate>
  )
}
