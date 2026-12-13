import type { SocialProvider } from '../../components/organisms/SocialLogin'
import type { AuthProviderId } from '../../services/auth'

/** Provedores sociais exibidos nas telas de autenticação (Login e Cadastro). */
export const socialProviders: SocialProvider<AuthProviderId>[] = [
  { id: 'github', label: 'Github', iconSrc: '/Github.svg' },
  { id: 'google', label: 'Gmail', iconSrc: '/Google.svg' },
]
