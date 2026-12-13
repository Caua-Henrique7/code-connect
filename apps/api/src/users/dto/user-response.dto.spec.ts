import { describe, expect, it } from 'vitest'
import { UserResponseDto } from './user-response.dto'

describe('UserResponseDto', () => {
  it('expõe só os dados públicos do usuário', () => {
    const createdAt = new Date('2026-12-12T13:00:00.000Z')
    const dto = UserResponseDto.from({ id: '1', name: 'Ana', email: 'ana@email.com', passwordHash: 'hash', createdAt })
    expect(dto).toEqual({ id: '1', name: 'Ana', email: 'ana@email.com', createdAt: '2026-12-12T13:00:00.000Z' })
  })
})
