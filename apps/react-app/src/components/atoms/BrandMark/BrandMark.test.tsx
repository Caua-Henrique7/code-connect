import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BrandMark } from './BrandMark'

describe('BrandMark', () => {
  it('é decorativo e aceita classes', () => {
    render(<BrandMark className="text-decor" />)
    const mark = screen.getByTestId('brand-mark')
    expect(mark).toHaveAttribute('aria-hidden', 'true')
    expect(mark).toHaveClass('text-decor')
  })
})
