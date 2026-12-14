import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProfileTemplate } from './ProfileTemplate'

describe('ProfileTemplate', () => {
  it('renderiza o conteúdo dentro do main e a decoração de fundo', () => {
    render(
      <ProfileTemplate>
        <h1>Perfil</h1>
      </ProfileTemplate>,
    )
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Perfil' }))
    expect(screen.getAllByTestId('brand-mark')).toHaveLength(2)
  })
})
