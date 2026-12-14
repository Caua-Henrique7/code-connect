import { cn } from '../../../lib/cn'

export type SortValue = 'recent' | 'popular'

const options: { value: SortValue; label: string }[] = [
  { value: 'recent', label: 'Recentes' },
  { value: 'popular', label: 'Populares' },
]

export interface SortTabsProps {
  value: SortValue
  onChange: (value: SortValue) => void
}

export function SortTabs({ value, onChange }: SortTabsProps) {
  return (
    <div role="group" aria-label="Ordenar posts" className="flex justify-center gap-6">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className={cn(
            'cursor-pointer rounded px-1 text-xl leading-normal outline-none focus-visible:ring-2 focus-visible:ring-accent',
            option.value === value ? 'font-semibold text-accent underline' : 'text-field hover:text-offwhite',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
