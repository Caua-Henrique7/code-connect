import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DividerWithText } from './DividerWithText'

describe('DividerWithText', () => {
  it('renderiza o texto entre as linhas', () => {
    const { container } = render(<DividerWithText>ou entre com outras contas</DividerWithText>)
    expect(screen.getByText('ou entre com outras contas')).toBeInTheDocument()
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2)
  })
})
