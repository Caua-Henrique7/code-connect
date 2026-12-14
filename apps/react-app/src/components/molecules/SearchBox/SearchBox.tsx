import { useId } from 'react'
import { Icon } from '../../atoms/Icon'

export interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
}

export function SearchBox({ value, onChange }: SearchBoxProps) {
  const id = useId()
  return (
    <div role="search" className="flex items-center gap-4 rounded bg-surface px-4 py-2 text-muted">
      <Icon name="search" className="size-8 shrink-0" />
      <label htmlFor={id} className="sr-only">
        Buscar posts
      </label>
      <input
        id={id}
        type="search"
        maxLength={100}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Digite o que você procura"
        className="w-full min-w-0 rounded bg-transparent text-base leading-normal text-offwhite outline-none placeholder:text-muted md:text-xl focus-visible:ring-2 focus-visible:ring-accent"
      />
    </div>
  )
}
