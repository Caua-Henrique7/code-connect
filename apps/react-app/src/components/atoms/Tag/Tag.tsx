import { cn } from '../../../lib/cn'
import { Icon } from '../Icon'

/** As tags são guardadas em minúsculas; na tela, a primeira letra é maiúscula. */
const formatTag = (tag: string) => tag.charAt(0).toUpperCase() + tag.slice(1)

const base = 'inline-flex min-h-6 items-center gap-2 rounded px-2 py-1 text-lg wrap-anywhere text-surface'
const interactive = 'cursor-pointer transition outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-accent'

export interface TagProps {
  name: string
  /** Destaca uma tag que está filtrando o feed. */
  active?: boolean
  onClick?: () => void
  /** Torna a tag um botão de remover, com "×". */
  onRemove?: () => void
  /** Nome acessível do botão (o texto visível continua sendo o nome da tag). */
  actionLabel?: string
}

export function Tag({ name, active = false, onClick, onRemove, actionLabel }: TagProps) {
  const className = cn(base, active ? 'bg-field' : 'bg-muted')
  const action = onRemove ?? onClick

  if (!action) return <span className={className}>{formatTag(name)}</span>

  return (
    <button type="button" className={cn(className, interactive)} onClick={action} aria-label={actionLabel}>
      {formatTag(name)}
      {onRemove && <Icon name="close" className="size-4" />}
    </button>
  )
}
