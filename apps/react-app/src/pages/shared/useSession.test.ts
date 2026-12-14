import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { tokenStore } from '../../services/tokenStore'
import { useSession } from './useSession'

describe('useSession', () => {
  afterEach(() => tokenStore.clear())

  it('acompanha o login e o logout', () => {
    const { result } = renderHook(() => useSession())
    expect(result.current).toBe(false)
    act(() => tokenStore.set('jwt', false))
    expect(result.current).toBe(true)
    act(() => tokenStore.clear())
    expect(result.current).toBe(false)
  })
})
