import type { ComponentProps } from 'react'
import { cn } from '../../../lib/cn'

export interface TextareaProps extends ComponentProps<'textarea'> {
  invalid?: boolean
  /** `light` para usar sobre fundos `bg-field`, onde o campo cinza não apareceria. */
  tone?: 'field' | 'light'
}

export function Textarea({ invalid = false, tone = 'field', className, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full resize-y rounded px-4 py-2 text-base text-ink outline-none placeholder:text-surface focus-visible:ring-2',
        tone === 'light' ? 'bg-offwhite focus-visible:ring-surface' : 'bg-field',
        tone === 'field' && (invalid ? 'ring-2 ring-danger focus-visible:ring-4 focus-visible:ring-danger' : 'focus-visible:ring-accent'),
        className,
      )}
      {...props}
    />
  )
}
