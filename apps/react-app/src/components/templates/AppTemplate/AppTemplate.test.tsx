import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppTemplate } from './AppTemplate'

describe('AppTemplate', () => {
  it('mostra o menu fora do conteúdo principal', () => {
    render(<AppTemplate menu={<nav>menu</nav>}>conteúdo</AppTemplate>)
    expect(screen.getByRole('main')).toHaveTextContent('conteúdo')
    expect(screen.getByRole('main')).not.toContainElement(screen.getByRole('navigation'))
  })
})
