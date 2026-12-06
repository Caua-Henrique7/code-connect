import { useId } from 'react'
import { Input, type InputProps } from '../../atoms/Input'
import { Label } from '../../atoms/Label'

export interface FormFieldProps extends Omit<InputProps, 'invalid'> {
  label: string
  error?: string
}

export function FormField({ label, error, id, 'aria-describedby': describedBy, ...inputProps }: FormFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-error`

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        id={inputId}
        invalid={Boolean(error)}
        {...inputProps}
        aria-describedby={[describedBy, error ? errorId : null].filter(Boolean).join(' ') || undefined}
      />
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
