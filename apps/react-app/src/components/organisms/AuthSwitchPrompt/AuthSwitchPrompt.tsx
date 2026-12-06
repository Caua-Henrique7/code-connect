import { Icon, type IconName } from '../../atoms/Icon'
import { Text } from '../../atoms/Text'
import { TextLink } from '../../atoms/TextLink'

export interface AuthSwitchPromptProps {
  question: string
  linkLabel: string
  to: string
  icon?: IconName
}

export function AuthSwitchPrompt({ question, linkLabel, to, icon = 'clipboard' }: AuthSwitchPromptProps) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <Text>{question}</Text>
      <TextLink to={to} variant="accent">
        {linkLabel}
        <Icon name={icon} className="size-6" />
      </TextLink>
    </div>
  )
}
