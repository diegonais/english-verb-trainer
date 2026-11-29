import { describe, expect, it } from 'vitest'
import { searchVerbs } from './catalog'
import { verbs } from './verbs'

describe('verb catalog', () => {
  it('preserves all records and original order, and filters by type', () => {
    expect(searchVerbs(verbs)).toEqual(verbs)
    expect(searchVerbs(verbs, '', 'regular')).toHaveLength(69)
    expect(searchVerbs(verbs, '', 'irregular')).toHaveLength(154)
  })

  it('finds partial matches in every form and translation ignoring case and accents', () => {
    for (const query of [' go ', 'WENT', 'gone']) {
      expect(searchVerbs(verbs, query).some((verb) => verb.baseForm === 'Go (Goes)')).toBe(true)
    }
    expect(
      searchVerbs(verbs, 'quemar').find((verb) => verb.baseForm === 'Burn')?.simplePast,
    ).toEqual(['Burnt', 'Burned'])
    expect(searchVerbs(verbs, 'sonar').some((verb) => verb.translations.includes('Soñar'))).toBe(
      true,
    )
  })

  it('combines search and type without deduplicating Learn or Show', () => {
    for (const query of ['Learn', 'Show']) {
      expect(searchVerbs(verbs, query)).toHaveLength(2)
      for (const filter of ['regular', 'irregular'] as const) {
        expect(searchVerbs(verbs, query, filter).map((verb) => verb.type)).toEqual([filter])
      }
    }
    expect(searchVerbs(verbs, 'no-match-xyz', 'regular')).toEqual([])
    expect(searchVerbs(verbs, '', 'regular')).toHaveLength(69)
  })

  it('returns literal records without mutating the dataset', () => {
    const before = JSON.stringify(verbs)
    expect(searchVerbs(verbs, 'Planed')[0]?.simplePast).toEqual(['Planed'])
    expect(
      searchVerbs(verbs, 'Use', 'regular').find((verb) => verb.baseForm === 'Use')?.edSound,
    ).toBe('/t/')
    for (const verb of searchVerbs(verbs, 'a'))
      expect(verb).toBe(verbs.find((entry) => entry.id === verb.id))
    expect(JSON.stringify(verbs)).toBe(before)
  })
})
