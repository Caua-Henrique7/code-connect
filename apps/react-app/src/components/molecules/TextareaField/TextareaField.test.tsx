import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TextareaField } from './TextareaField'

describe('TextareaField', () => {
  it('liga o rótulo ao campo', () => {
    render(<TextareaField label="Descrição" />)
    expect(screen.getByRole('textbox', { name: 'Descrição' })).not.toHaveAttribute('aria-invalid')
  })

  it('descreve o campo com o erro', () => {
    render(<TextareaField label="Descrição" error="Informe a descrição." />)
    const field = screen.getByRole('textbox', { name: 'Descrição' })
    expect(field).toHaveAttribute('aria-invalid', 'true')
    expect(field).toHaveAccessibleDescription('Informe a descrição.')
  })
})
