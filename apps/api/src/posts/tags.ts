export const MAX_TAGS = 5
export const MAX_TAG_LENGTH = 30

/** Minúsculas, sem espaços sobrando, sem vazias e sem repetidas. */
export function normalizeTags(tags: unknown[]): string[] {
  const normalized = tags.map((tag) => (typeof tag === 'string' ? tag.trim().toLowerCase().replace(/\s+/g, ' ') : tag))
  return [...new Set(normalized)].filter((tag) => tag !== '') as string[]
}
