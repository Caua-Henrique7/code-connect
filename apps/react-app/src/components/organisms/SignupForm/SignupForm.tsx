import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { Icon } from '../../atoms/Icon'
import { FormField } from '../../molecules/FormField'

export interface SignupFormValues {
  name: string
  email: string
  password: string
  remember: boolean
}

type FieldErrors = Partial<Record<'name' | 'email' | 'password', string>>

export interface SignupFormProps {
  onSubmit: (values: SignupFormValues) => void | Promise<void>
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
/** O mesmo mínimo exigido pela API. */
const PASSWORD_MIN_LENGTH = 6

function validate({ name, email, password }: SignupFormValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!name.trim()) errors.name = 'Informe seu nome.'
  if (!email.trim()) errors.email = 'Informe seu email.'
  else if (!EMAIL_PATTERN.test(email.trim())) errors.email = 'Informe um email válido.'
  if (!password) errors.password = 'Informe uma senha.'
  else if (password.length < PASSWORD_MIN_LENGTH) {
    errors.password = `A senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`
  }
  return errors
}

export function SignupForm({ onSubmit }: SignupFormProps) {
  const [values, setValues] = useState<SignupFormValues>({ name: '', email: '', password: '', remember: false })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const update = <K extends keyof SignupFormValues>(key: K, value: SignupFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setSubmitError(null)
    if (key in errors) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    setSubmitError(null)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      await onSubmit({ ...values, name: values.name.trim(), email: values.email.trim() })
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível concluir o cadastro.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        label="Nome"
        name="name"
        autoComplete="name"
        placeholder="Nome completo"
        value={values.name}
        error={errors.name}
        onChange={(e) => update('name', e.target.value)}
      />
      <FormField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="Digite seu email"
        value={values.email}
        error={errors.email}
        onChange={(e) => update('email', e.target.value)}
      />
      <div className="flex flex-col gap-2">
        <FormField
          label="Senha"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="******"
          value={values.password}
          error={errors.password}
          onChange={(e) => update('password', e.target.value)}
        />
        <Checkbox
          label="Lembrar-me"
          name="remember"
          checked={values.remember}
          onChange={(e) => update('remember', e.target.checked)}
        />
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      )}

      <Button type="submit" disabled={submitting} className="mt-4" icon={<Icon name="arrow-right" />}>
        {submitting ? 'Cadastrando...' : 'Cadastrar'}
      </Button>
    </form>
  )
}
