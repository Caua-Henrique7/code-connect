import type { ComponentProps } from 'react'
import { cn } from '../../../lib/cn'

export interface InputProps extends ComponentProps<'input'> {
  invalid?: boolean
}

export function Input({ invalid = false, className, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        'w-full rounded bg-field px-4 py-2 text-base text-ink outline-none placeholder:text-surface',
        'focus-visible:ring-2',
        invalid ? 'ring-2 ring-danger focus-visible:ring-4 focus-visible:ring-danger' : 'focus-visible:ring-accent',
        className,
      )}
      {...props}
    />
  )
}
