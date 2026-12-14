import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { TagInput } from './TagInput'

function Controlled() {
  const [tags, setTags] = useState<string[]>([])
  return <TagInput value={tags} onChange={setTags} />
}

describe('TagInput', () => {
  it('adiciona com Enter, vírgula ou ao sair do campo, sem repetir', async () => {
    render(<Controlled />)
    const field = screen.getByRole('textbox', { name: 'Tags' })
    await userEvent.type(field, 'React{Enter}css,react{Enter}node')
    await userEvent.tab()
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual(['React', 'Css', 'Node'])
  })

  it('remove uma tag', async () => {
    render(<Controlled />)
    await userEvent.type(screen.getByRole('textbox', { name: 'Tags' }), 'react{Enter}')
    await userEvent.click(screen.getByRole('button', { name: 'Remover tag react' }))
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })

  it('para no limite de 5 tags', async () => {
    render(<Controlled />)
    const field = screen.getByRole('textbox', { name: 'Tags' })
    await userEvent.type(field, 'a,b,c,d,e,f,')
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(field).toHaveAttribute('readonly')
  })
})
