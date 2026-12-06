import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AuthBanner } from './AuthBanner'

describe('AuthBanner', () => {
  it('renderiza a imagem com src e texto alternativo', () => {
    render(<AuthBanner src="/banner.png" alt="Pessoa programando" />)
    expect(screen.getByRole('img', { name: 'Pessoa programando' })).toHaveAttribute('src', '/banner.png')
  })
})
