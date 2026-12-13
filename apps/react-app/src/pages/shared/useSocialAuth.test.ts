import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { authService } from '../../services/auth'
import { useSocialAuth } from './useSocialAuth'

describe('useSocialAuth', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('chama o provedor e repassa o usuário em caso de sucesso', async () => {
    vi.spyOn(authService, 'loginWithProvider').mockResolvedValue({ user: { identifier: 'github' } })
    const onSuccess = vi.fn()
    const { result } = renderHook(() => useSocialAuth(onSuccess))
    await act(() => result.current.select('github'))
    expect(onSuccess).toHaveBeenCalledWith({ identifier: 'github' })
    expect(result.current.pending).toBe(false)
    expect(result.current.error).toBeNull()
  })

  it('expõe a mensagem de erro e permite limpá-la', async () => {
    vi.spyOn(authService, 'loginWithProvider').mockRejectedValue(new Error('Provedor indisponível.'))
    const { result } = renderHook(() => useSocialAuth(vi.fn()))
    await act(() => result.current.select('google'))
    expect(result.current.error).toBe('Provedor indisponível.')
    act(() => result.current.clearError())
    await waitFor(() => expect(result.current.error).toBeNull())
  })
})
