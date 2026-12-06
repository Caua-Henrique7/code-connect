import { useState, type FormEvent } from 'react'
import { Button } from '../../atoms/Button'
import { Checkbox } from '../../atoms/Checkbox'
import { Icon } from '../../atoms/Icon'
import { TextLink } from '../../atoms/TextLink'
import { FormField } from '../../molecules/FormField'

export interface LoginFormValues {
  identifier: string
  password: string
  remember: boolean
}

type FieldErrors = Partial<Record<'identifier' | 'password', string>>

export interface LoginFormProps {
  onSubmit: (values: LoginFormValues) => void | Promise<void>
  forgotPasswordTo?: string
}

function validate({ identifier, password }: LoginFormValues): FieldErrors {
  const errors: FieldErrors = {}
  if (!identifier.trim()) errors.identifier = 'Informe seu email ou usuário.'
  if (!password) errors.password = 'Informe sua senha.'
  return errors
}

export function LoginForm({ onSubmit, forgotPasswordTo = '/esqueci-senha' }: LoginFormProps) {
  const [values, setValues] = useState<LoginFormValues>({ identifier: '', password: '', remember: false })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const update = <K extends keyof LoginFormValues>(key: K, value: LoginFormValues[K]) => {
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
      await onSubmit(values)
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível fazer login.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <FormField
        label="Email ou usuário"
        name="identifier"
        autoComplete="username"
        placeholder="usuario123"
        value={values.identifier}
        error={errors.identifier}
        onChange={(e) => update('identifier', e.target.value)}
      />
      <FormField
        label="Senha"
        name="password"
        type="password"
        autoComplete="current-password"
        placeholder="******"
        value={values.password}
        error={errors.password}
        onChange={(e) => update('password', e.target.value)}
      />

      <div className="flex items-center justify-between gap-4">
        <Checkbox
          label="Lembrar-me"
          name="remember"
          checked={values.remember}
          onChange={(e) => update('remember', e.target.checked)}
        />
        <TextLink to={forgotPasswordTo}>Esqueci a senha</TextLink>
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-danger">
          {submitError}
        </p>
      )}

      <Button
        type="submit"
        disabled={submitting}
        className="mt-6"
        icon={<Icon name="arrow-right" />}
      >
        {submitting ? 'Entrando...' : 'Login'}
      </Button>
    </form>
  )
}
