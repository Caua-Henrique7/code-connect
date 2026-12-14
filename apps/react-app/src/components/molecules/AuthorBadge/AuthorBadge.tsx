import { cn } from '../../../lib/cn'
import { Avatar } from '../../atoms/Avatar'

export interface AuthorBadgeProps {
  name: string
  /** `dark` para fundos claros (`bg-field`). */
  tone?: 'muted' | 'dark'
}

export function AuthorBadge({ name, tone = 'muted' }: AuthorBadgeProps) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <Avatar name={name} />
      <span className={cn('text-base font-semibold wrap-anywhere', tone === 'dark' ? 'text-surface' : 'text-field')}>{name}</span>
    </span>
  )
}
