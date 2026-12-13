import { DividerWithText } from '../../molecules/DividerWithText'
import { SocialButton } from '../../molecules/SocialButton'

export interface SocialProvider<Id extends string = string> {
  id: Id
  label: string
  iconSrc: string
}

export interface SocialLoginProps<Id extends string = string> {
  providers: SocialProvider<Id>[]
  onSelect: (providerId: Id) => void | Promise<void>
  dividerText?: string
  disabled?: boolean
}

export function SocialLogin<Id extends string>({
  providers,
  onSelect,
  dividerText = 'ou entre com outras contas',
  disabled = false,
}: SocialLoginProps<Id>) {
  return (
    <div className="flex flex-col gap-2">
      <DividerWithText>{dividerText}</DividerWithText>
      <ul className="flex items-center justify-center gap-6">
        {providers.map((provider) => (
          <li key={provider.id}>
            <SocialButton
              label={provider.label}
              iconSrc={provider.iconSrc}
              onClick={() => onSelect(provider.id)}
              disabled={disabled}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
