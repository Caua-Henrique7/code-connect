import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthTemplate } from './AuthTemplate'

describe('AuthTemplate', () => {
  it('renderiza o banner, o conteúdo e a decoração de fundo', () => {
    render(
      <AuthTemplate banner={{ src: '/banner.png', alt: 'Banner de login' }}>
        <h1>Login</h1>
      </AuthTemplate>,
    )
    expect(screen.getByRole('img', { name: 'Banner de login' })).toHaveAttribute('src', '/banner.png')
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Login' }))
    expect(screen.getAllByTestId('brand-mark')).toHaveLength(2)
  })
})
