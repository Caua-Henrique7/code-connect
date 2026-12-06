import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { LoginForm, type LoginFormProps } from './LoginForm'

function setup(props: Partial<LoginFormProps> = {}) {
  const onSubmit = props.onSubmit ?? vi.fn()
  render(
    <MemoryRouter>
      <LoginForm {...props} onSubmit={onSubmit} />
    </MemoryRouter>,
  )
  return {
    onSubmit,
    identifier: screen.getByLabelText('Email ou usuário'),
    password: screen.getByLabelText('Senha'),
    remember: screen.getByRole('checkbox', { name: 'Lembrar-me' }),
    submit: screen.getByRole('button', { name: 'Login' }),
  }
}

describe('LoginForm', () => {
  it('renderiza campos, lembrar-me e link de recuperação', () => {
    setup()
    expect(screen.getByRole('link', { name: 'Esqueci a senha' })).toHaveAttribute('href', '/esqueci-senha')
  })

  it('valida campos obrigatórios e não envia', async () => {
    const { onSubmit, submit, identifier } = setup()
    await userEvent.click(submit)
    expect(screen.getByText('Informe seu email ou usuário.')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument()
    expect(identifier).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('limpa o erro do campo ao digitar', async () => {
    const { submit, identifier } = setup()
    await userEvent.click(submit)
    await userEvent.type(identifier, 'a')
    expect(screen.queryByText('Informe seu email ou usuário.')).not.toBeInTheDocument()
  })

  it('envia os valores preenchidos, incluindo lembrar-me', async () => {
    const { onSubmit, identifier, password, remember, submit } = setup()
    await userEvent.type(identifier, 'usuario123')
    await userEvent.type(password, 'segredo')
    await userEvent.click(remember)
    await userEvent.click(submit)
    expect(onSubmit).toHaveBeenCalledWith({ identifier: 'usuario123', password: 'segredo', remember: true })
  })

  it('exibe o erro retornado pelo envio', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Credenciais inválidas.'))
    const { identifier, password, submit } = setup({ onSubmit })
    await userEvent.type(identifier, 'usuario123')
    await userEvent.type(password, 'errada')
    await userEvent.click(submit)
    expect(await screen.findByRole('alert')).toHaveTextContent('Credenciais inválidas.')
    expect(screen.getByRole('button', { name: 'Login' })).toBeEnabled()
  })

  it('limpa o erro de envio ao editar um campo', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Credenciais inválidas.'))
    const { identifier, password, submit } = setup({ onSubmit })
    await userEvent.type(identifier, 'usuario123')
    await userEvent.type(password, 'errada')
    await userEvent.click(submit)
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    await userEvent.type(password, 'x')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('desabilita o botão enquanto envia', async () => {
    let resolve!: () => void
    const onSubmit = vi.fn(() => new Promise<void>((r) => (resolve = r)))
    const { identifier, password, submit } = setup({ onSubmit })
    await userEvent.type(identifier, 'usuario123')
    await userEvent.type(password, 'segredo')
    await userEvent.click(submit)
    expect(screen.getByRole('button', { name: 'Entrando...' })).toBeDisabled()
    resolve()
    expect(await screen.findByRole('button', { name: 'Login' })).toBeEnabled()
  })
})
