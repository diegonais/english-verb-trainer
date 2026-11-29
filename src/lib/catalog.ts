import type { Verb, VerbType } from '../types/verb'

export type CatalogFilter = 'all' | VerbType

function normalizeSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim().replace(/\s+/g, ' ')
}

export function searchVerbs(
  source: readonly Verb[],
  query = '',
  filter: CatalogFilter = 'all',
): Verb[] {
  const needle = normalizeSearch(query)
  return source.filter(
    (verb) =>
      (filter === 'all' || verb.type === filter) &&
      [verb.baseForm, ...verb.simplePast, ...verb.pastParticiple, ...verb.translations].some(
        (value) => normalizeSearch(value).includes(needle),
      ),
  )
}
