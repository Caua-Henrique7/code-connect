import { useState, type KeyboardEvent } from 'react'
import { Tag } from '../../atoms/Tag'
import { FormField } from '../FormField'

/** Os mesmos limites da API. */
const MAX_TAGS = 5
const MAX_LENGTH = 30

export interface TagInputProps {
  value: string[]
  onChange: (tags: string[]) => void
}

/** Campo de tags: Enter ou vírgula adicionam, "×" remove. */
export function TagInput({ value, onChange }: TagInputProps) {
  const [text, setText] = useState('')
  const full = value.length >= MAX_TAGS

  const add = () => {
    const tag = text.trim().toLowerCase().replace(/\s+/g, ' ')
    setText('')
    if (tag && !full && !value.includes(tag)) onChange([...value, tag])
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' && event.key !== ',') return
    // Sem isto, o Enter enviaria o formulário.
    event.preventDefault()
    add()
  }

  return (
    <div className="flex flex-col gap-2">
      <FormField
        label="Tags"
        name="tag"
        maxLength={MAX_LENGTH}
        readOnly={full}
        value={text}
        placeholder={full ? `Limite de ${MAX_TAGS} tags` : 'Digite e pressione Enter'}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        // Quem sai do campo sem apertar Enter não perde a tag digitada.
        onBlur={add}
      />
      {value.length > 0 && (
        <ul aria-label="Tags adicionadas" className="flex flex-wrap gap-2">
          {value.map((tag) => (
            <li key={tag}>
              <Tag name={tag} active actionLabel={`Remover tag ${tag}`} onRemove={() => onChange(value.filter((item) => item !== tag))} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
