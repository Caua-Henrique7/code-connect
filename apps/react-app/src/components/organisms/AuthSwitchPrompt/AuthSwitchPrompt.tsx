import { cn } from '../../../lib/cn'
import { Icon, type IconName } from '../../atoms/Icon'
import { Text } from '../../atoms/Text'
import { TextLink } from '../../atoms/TextLink'

type AuthSwitchPromptAlign = 'center' | 'start'

const layouts: Record<AuthSwitchPromptAlign, string> = {
  center: 'flex-col items-center gap-2 text-center',
  start: 'flex-col items-start md:flex-row md:items-center md:gap-2',
}

export interface AuthSwitchPromptProps {
  question: string
  linkLabel: string
  to: string
  /** Repassado ao link, para não perder a tela de onde a pessoa veio. */
  state?: unknown
  icon?: IconName
  /** `center`: pergunta acima do link, centralizado (Login). `start`: alinhado à esquerda, em linha no desktop (Cadastro). */
  align?: AuthSwitchPromptAlign
}

export function AuthSwitchPrompt({ question, linkLabel, to, state, icon = 'clipboard', align = 'center' }: AuthSwitchPromptProps) {
  return (
    <div className={cn('flex', layouts[align])}>
      <Text variant={align === 'start' ? 'paragraph' : 'body'}>{question}</Text>
      <TextLink to={to} state={state} variant="accent">
        {linkLabel}
        <Icon name={icon} className="size-6" />
      </TextLink>
    </div>
  )
}
