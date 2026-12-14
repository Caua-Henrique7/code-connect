import { describe, expect, it } from 'vitest'
import { loginState, returnPath } from './returnTo'

describe('returnTo', () => {
  it('guarda o caminho com a busca', () => {
    expect(loginState({ pathname: '/feed', search: '?q=a' })).toEqual({ from: '/feed?q=a' })
  })

  it('só aceita caminhos da aplicação', () => {
    expect(returnPath({ from: '/posts/1' })).toBe('/posts/1')
    expect(returnPath({ from: '//outro.site' })).toBeUndefined()
    expect(returnPath({ from: 'https://outro.site' })).toBeUndefined()
    expect(returnPath(null)).toBeUndefined()
  })
})
