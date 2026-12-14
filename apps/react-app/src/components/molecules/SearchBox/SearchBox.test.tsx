import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SearchBox } from './SearchBox'

describe('SearchBox', () => {
  it('é uma região de busca com campo rotulado', async () => {
    const onChange = vi.fn()
    render(<SearchBox value="" onChange={onChange} />)
    expect(screen.getByRole('search')).toBeInTheDocument()
    await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar posts' }), 'r')
    expect(onChange).toHaveBeenCalledWith('r')
  })
})
