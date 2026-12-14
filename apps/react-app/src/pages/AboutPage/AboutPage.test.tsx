import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AboutPage } from './AboutPage'

describe('AboutPage', () => {
  it('apresenta o projeto e leva ao feed', () => {
    render(
      <MemoryRouter>
        <AboutPage />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Sobre nós' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver o feed' })).toHaveAttribute('href', '/feed')
  })
})
