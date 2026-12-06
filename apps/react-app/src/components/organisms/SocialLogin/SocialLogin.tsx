import { DividerWithText } from '../../molecules/DividerWithText'
import { SocialButton } from '../../molecules/SocialButton'

export interface SocialProvider<Id extends string = string> {
  id: Id
  label: string
  iconSrc: string
}

export interface SocialLoginProps<Id extends string = string> {
  providers: SocialProvider<Id>[]
  onSelect: (providerId: Id) => void
  dividerText?: string
}

export function SocialLogin<Id extends string>({
  providers,
  onSelect,
  dividerText = 'ou entre com outras contas',
}: SocialLoginProps<Id>) {
  return (
    <div className="flex flex-col gap-3">
      <DividerWithText>{dividerText}</DividerWithText>
      <ul className="flex justify-center gap-6">
        {providers.map((provider) => (
          <li key={provider.id}>
            <SocialButton
              label={provider.label}
              iconSrc={provider.iconSrc}
              onClick={() => onSelect(provider.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}
