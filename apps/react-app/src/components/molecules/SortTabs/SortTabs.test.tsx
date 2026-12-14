import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SortTabs } from './SortTabs'

describe('SortTabs', () => {
  it('marca a ordenação atual e troca ao clicar', async () => {
    const onChange = vi.fn()
    render(<SortTabs value="recent" onChange={onChange} />)
    expect(screen.getByRole('button', { name: 'Recentes' })).toHaveAttribute('aria-pressed', 'true')
    await userEvent.click(screen.getByRole('button', { name: 'Populares' }))
    expect(onChange).toHaveBeenCalledWith('popular')
  })
})
