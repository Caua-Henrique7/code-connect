import { cn } from '../../../lib/cn'

type AvatarSize = 'sm' | 'lg'

const sizes: Record<AvatarSize, string> = {
  sm: 'size-8 text-xs',
  lg: 'size-16 text-2xl',
}

/** Primeira letra do primeiro e do último nome. */
function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words
  return letters.map((word) => word.charAt(0).toUpperCase()).join('')
}

export interface AvatarProps {
  name: string
  size?: AvatarSize
}

/** Iniciais da pessoa. É decorativo: o nome deve aparecer por escrito ao lado. */
export function Avatar({ name, size = 'sm' }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-petrol', sizes[size])}
    >
      {initials(name)}
    </span>
  )
}
