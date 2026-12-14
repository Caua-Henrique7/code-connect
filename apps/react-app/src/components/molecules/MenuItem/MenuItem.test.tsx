import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { MenuItem } from './MenuItem'

describe('MenuItem', () => {
  it('é um link que marca a página atual', () => {
    render(
      <MemoryRouter initialEntries={['/feed']}>
        <MenuItem icon="feed" label="Feed" to="/feed" />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'Feed' })).toHaveAttribute('aria-current', 'page')
  })

  it('é um botão quando recebe uma ação', async () => {
    const onClick = vi.fn()
    render(<MenuItem icon="logout" label="Sair" onClick={onClick} />)
    await userEvent.click(screen.getByRole('button', { name: 'Sair' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
