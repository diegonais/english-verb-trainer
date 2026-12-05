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

/** Adds or removes ids from a selection, keeping it unique and in dataset order. */
export function updateSelection(
  current: readonly number[],
  ids: readonly number[],
  include: boolean,
): number[] {
  const next = new Set(current)
  for (const id of ids) {
    if (include) next.add(id)
    else next.delete(id)
  }
  return [...next].sort((a, b) => a - b)
}
