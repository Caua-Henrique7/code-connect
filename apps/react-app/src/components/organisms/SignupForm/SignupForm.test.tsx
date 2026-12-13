import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SignupForm, type SignupFormProps } from './SignupForm'

function setup(props: Partial<SignupFormProps> = {}) {
  const onSubmit = props.onSubmit ?? vi.fn()
  render(<SignupForm onSubmit={onSubmit} />)
  return {
    onSubmit,
    name: screen.getByLabelText('Nome'),
    email: screen.getByLabelText('Email'),
    password: screen.getByLabelText('Senha'),
    remember: screen.getByRole('checkbox', { name: 'Lembrar-me' }),
    submit: screen.getByRole('button', { name: 'Cadastrar' }),
  }
}

async function fill({ name, email, password }: ReturnType<typeof setup>, emailValue = 'ana@email.com') {
  await userEvent.type(name, 'Ana Souza')
  await userEvent.type(email, emailValue)
  await userEvent.type(password, 'segredo')
}

describe('SignupForm', () => {
  it('renderiza os campos com os placeholders do layout', () => {
    const { name, email, password, remember } = setup()
    expect(name).toHaveAttribute('placeholder', 'Nome completo')
    expect(email).toHaveAttribute('type', 'email')
    expect(email).toHaveAttribute('placeholder', 'Digite seu email')
    expect(password).toHaveAttribute('type', 'password')
    expect(password).toHaveAttribute('autocomplete', 'new-password')
    expect(remember).not.toBeChecked()
  })

  it('valida campos obrigatórios e não envia', async () => {
    const { onSubmit, submit, name } = setup()
    await userEvent.click(submit)
    expect(screen.getByText('Informe seu nome.')).toBeInTheDocument()
    expect(screen.getByText('Informe seu email.')).toBeInTheDocument()
    expect(screen.getByText('Informe uma senha.')).toBeInTheDocument()
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('valida o formato do email', async () => {
    const fields = setup()
    await fill(fields, 'ana@')
    await userEvent.click(fields.submit)
    expect(screen.getByText('Informe um email válido.')).toBeInTheDocument()
    expect(fields.onSubmit).not.toHaveBeenCalled()
  })

  it('exige uma senha com pelo menos 6 caracteres', async () => {
    const fields = setup()
    await userEvent.type(fields.name, 'Ana Souza')
    await userEvent.type(fields.email, 'ana@email.com')
    await userEvent.type(fields.password, '12345')
    await userEvent.click(fields.submit)
    expect(screen.getByText('A senha deve ter pelo menos 6 caracteres.')).toBeInTheDocument()
    expect(fields.password).toHaveAttribute('aria-invalid', 'true')
    expect(fields.onSubmit).not.toHaveBeenCalled()
  })

  it('limpa o erro do campo ao digitar', async () => {
    const { submit, name } = setup()
    await userEvent.click(submit)
    await userEvent.type(name, 'A')
    expect(screen.queryByText('Informe seu nome.')).not.toBeInTheDocument()
  })

  it('envia os valores preenchidos, incluindo lembrar-me', async () => {
    const fields = setup()
    await fill(fields)
    await userEvent.click(fields.remember)
    await userEvent.click(fields.submit)
    expect(fields.onSubmit).toHaveBeenCalledWith({
      name: 'Ana Souza',
      email: 'ana@email.com',
      password: 'segredo',
      remember: true,
    })
  })

  it('exibe o erro retornado pelo envio', async () => {
    const fields = setup({ onSubmit: vi.fn().mockRejectedValue(new Error('Email já cadastrado.')) })
    await fill(fields)
    await userEvent.click(fields.submit)
    expect(await screen.findByRole('alert')).toHaveTextContent('Email já cadastrado.')
    expect(screen.getByRole('button', { name: 'Cadastrar' })).toBeEnabled()
  })

  it('desabilita o botão enquanto envia', async () => {
    let resolve!: () => void
    const fields = setup({ onSubmit: vi.fn(() => new Promise<void>((r) => (resolve = r))) })
    await fill(fields)
    await userEvent.click(fields.submit)
    expect(screen.getByRole('button', { name: 'Cadastrando...' })).toBeDisabled()
    resolve()
    expect(await screen.findByRole('button', { name: 'Cadastrar' })).toBeEnabled()
  })
})
