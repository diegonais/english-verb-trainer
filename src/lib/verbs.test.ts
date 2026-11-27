import { describe, expect, it } from 'vitest'
import { getVerbsByType, verbs } from './verbs'

const EXPECTED_TOTAL = 223
const EXPECTED_IRREGULAR = 154
const EXPECTED_REGULAR = 69

describe('verbs dataset', () => {
  it('contains every record of the class PDF', () => {
    expect(verbs).toHaveLength(EXPECTED_TOTAL)
    expect(getVerbsByType('irregular')).toHaveLength(EXPECTED_IRREGULAR)
    expect(getVerbsByType('regular')).toHaveLength(EXPECTED_REGULAR)
  })

  it('has sequential unique ids from 1 to 223', () => {
    expect(verbs.map((verb) => verb.id)).toEqual(
      Array.from({ length: EXPECTED_TOTAL }, (_, index) => index + 1),
    )
  })

  it('has non-empty forms and translations in every record', () => {
    for (const verb of verbs) {
      expect(verb.baseForm.trim(), `id ${verb.id}`).not.toBe('')
      for (const list of [verb.simplePast, verb.pastParticiple, verb.translations]) {
        expect(list.length, `id ${verb.id}`).toBeGreaterThan(0)
        for (const value of list) expect(value.trim(), `id ${verb.id}`).not.toBe('')
      }
    }
  })

  it('uses valid types and source pages', () => {
    for (const verb of verbs) {
      expect(['regular', 'irregular']).toContain(verb.type)
      expect(verb.sourcePage).toBeGreaterThanOrEqual(1)
      expect(verb.sourcePage).toBeLessThanOrEqual(5)
    }
  })

  it('classifies the -ed sound only for regular verbs', () => {
    const regularSounds = getVerbsByType('regular').map((verb) => verb.edSound)
    const irregularSounds = getVerbsByType('irregular').map((verb) => verb.edSound)
    expect(regularSounds.every((sound) => ['/Id/', '/t/', '/d/'].includes(sound ?? ''))).toBe(true)
    expect(irregularSounds.every((sound) => sound === null)).toBe(true)
  })

  it('keeps the literal PDF content without corrections', () => {
    const byId = (id: number) => verbs.find((verb) => verb.id === id)
    expect(byId(3)?.baseForm).toBe('Be/ am, are, is')
    expect(byId(33)?.baseForm).toBe('Do (Does)')
    expect(byId(214)?.simplePast).toEqual(['Planed'])
    expect(byId(201)?.translations).toEqual(['Retar', 'Retar'])
  })

  it('keeps verbs repeated across both lists', () => {
    for (const baseForm of ['Learn', 'Show']) {
      const types = verbs.filter((verb) => verb.baseForm === baseForm).map((verb) => verb.type)
      expect(types.sort()).toEqual(['irregular', 'regular'])
    }
  })
})
