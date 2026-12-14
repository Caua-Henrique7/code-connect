import { useId, useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Textarea } from '../../atoms/Textarea'

export interface CommentFormProps {
  label: string
  submitLabel: string
  onSubmit: (body: string) => Promise<void>
  /** Põe o cursor no campo ao abrir (ex.: depois de "Responder"). */
  autoFocus?: boolean
}

/** Formulário de comentário, sobre o fundo claro da seção de comentários. */
export function CommentForm({ label, submitLabel, onSubmit, autoFocus }: CommentFormProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!body.trim()) return setError('Escreva o comentário.')

    setError('')
    setSubmitting(true)
    try {
      await onSubmit(body.trim())
      setBody('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Não foi possível enviar o comentário.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col items-start gap-2">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Textarea
        id={id}
        tone="light"
        rows={2}
        maxLength={1000}
        placeholder={label}
        autoFocus={autoFocus}
        value={body}
        invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          setBody(event.target.value)
          setError('')
        }}
      />
      {error && (
        // `text-danger` não tem contraste sobre o fundo claro: o erro vai em um bloco escuro.
        <p id={errorId} role="alert" className="rounded bg-surface px-2 py-1 text-base text-danger">
          {error}
        </p>
      )}
      <Button type="submit" variant="dark" disabled={submitting} className="sm:w-auto">
        {submitting ? 'Enviando...' : submitLabel}
      </Button>
    </form>
  )
}
