import { useId } from 'react'
import { Label } from '../../atoms/Label'
import { Textarea, type TextareaProps } from '../../atoms/Textarea'

export interface TextareaFieldProps extends Omit<TextareaProps, 'invalid' | 'tone'> {
  label: string
  error?: string
}

export function TextareaField({ label, error, id, ...props }: TextareaFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <Textarea id={inputId} invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...props} />
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
