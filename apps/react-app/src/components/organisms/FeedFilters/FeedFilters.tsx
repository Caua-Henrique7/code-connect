import { Tag } from '../../atoms/Tag'
import { SearchBox } from '../../molecules/SearchBox'

export interface FeedFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  tags: string[]
  /** Tags oferecidas como atalho de filtro. */
  suggestions: string[]
  onAddTag: (tag: string) => void
  onRemoveTag: (tag: string) => void
  onClear: () => void
}

export function FeedFilters({ search, onSearchChange, tags, suggestions, onAddTag, onRemoveTag, onClear }: FeedFiltersProps) {
  const available = suggestions.filter((tag) => !tags.includes(tag))

  return (
    <div className="flex flex-col gap-4">
      <SearchBox value={search} onChange={onSearchChange} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <ul aria-label="Filtros por tag" className="flex flex-wrap gap-6">
          {tags.map((tag) => (
            <li key={tag}>
              <Tag name={tag} active actionLabel={`Remover filtro ${tag}`} onRemove={() => onRemoveTag(tag)} />
            </li>
          ))}
          {available.map((tag) => (
            <li key={tag}>
              <Tag name={tag} actionLabel={`Filtrar por ${tag}`} onClick={() => onAddTag(tag)} />
            </li>
          ))}
        </ul>
        {(search !== '' || tags.length > 0) && (
          <button
            type="button"
            onClick={onClear}
            className="cursor-pointer rounded px-1 text-lg text-field outline-none hover:text-offwhite focus-visible:ring-2 focus-visible:ring-accent"
          >
            Limpar tudo
          </button>
        )}
      </div>
    </div>
  )
}
