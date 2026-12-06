import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FormField } from './FormField'

describe('FormField', () => {
  it('associa rótulo e campo', () => {
    render(<FormField label="Email ou usuário" placeholder="usuario123" />)
    const input = screen.getByLabelText('Email ou usuário')
    expect(input).toHaveAttribute('placeholder', 'usuario123')
    expect(input).not.toHaveAttribute('aria-invalid')
  })

  it('exibe e vincula a mensagem de erro', () => {
    render(<FormField label="Senha" type="password" error="Informe sua senha." />)
    const input = screen.getByLabelText('Senha')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Informe sua senha.')
  })

  it('mescla o aria-describedby do chamador com o do erro', () => {
    render(<FormField label="Senha" error="Informe sua senha." aria-describedby="dica" />)
    expect(screen.getByLabelText('Senha').getAttribute('aria-describedby')).toMatch(/^dica .+-error$/)
  })
})
