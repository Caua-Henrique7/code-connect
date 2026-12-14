import { describe, expect, it } from 'vitest'
import { removeAccents, searchTerms } from './search'

describe('searchTerms', () => {
  it('separa as palavras em minúsculas e mantém palavras com hífen', () => {
    expect(searchTerms('  Componentes FRONT-END, acessível! ')).toEqual(['componentes', 'front-end', 'acessível'])
  })

  it('descarta operadores e aspas do tsquery', () => {
    expect(searchTerms("a & b | !c <-> d:* 'e'")).toEqual(['a', 'b', 'c', 'd', 'e'])
    expect(searchTerms('!!! &')).toEqual([])
  })

  it('limita a quantidade de termos', () => {
    expect(searchTerms('a b c d e f g h i j k l')).toHaveLength(10)
  })

  it('remove acentos', () => {
    expect(removeAccents('botão-ação')).toBe('botao-acao')
  })
})
