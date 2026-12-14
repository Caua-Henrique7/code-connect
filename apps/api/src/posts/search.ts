import { type SQL, sql } from 'drizzle-orm'

const MAX_TERMS = 10
const TERM = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu

/** Palavras da busca. Só letras, números e hífen passam, então não há como escrever operadores de `tsquery`. */
export function searchTerms(query: string): string[] {
  return (query.normalize('NFC').toLowerCase().match(TERM) ?? []).slice(0, MAX_TERMS)
}

export const removeAccents = (term: string) => term.normalize('NFD').replace(/\p{M}/gu, '')

/**
 * `tsquery` em que todos os termos precisam aparecer, cada um como começo de palavra ("reac" acha "React").
 * Cada termo vale pela raiz em português, pelo texto como digitado (tags) ou pelo texto sem acentos.
 * Palavras vazias ("de", "com") são ignoradas, menos a última, que ainda pode estar sendo digitada.
 */
export function searchQuery(terms: string[]): SQL {
  const parts = terms.map((term, position) => {
    // `::tsquery` usa o texto como está, sem passar pelo parser (que quebraria "front-end").
    const literal = (value: string) => sql`${`'${value}':*`}::tsquery`
    const stemmed = sql`to_tsquery('portuguese', ${`${term}:*`})`
    const any = sql`(${stemmed} || ${literal(term)} || ${literal(removeAccents(term))})`
    if (position === terms.length - 1) return any
    return sql`(case when numnode(${stemmed}) = 0 then ''::tsquery else ${any} end)`
  })
  return sql.join(parts, sql` && `)
}
