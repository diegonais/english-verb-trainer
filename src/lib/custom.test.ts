import { describe, expect, it } from 'vitest'
import { updateSelection } from './catalog'
import { createPractice } from './practice'
import { defaultSettings, emptyProgress, isSettings, practicePool } from './progress'
import { verbs } from './verbs'

describe('custom practice', () => {
  it('keeps selections unique and in dataset order', () => {
    expect(updateSelection([5], [3, 5, 1], true)).toEqual([1, 3, 5])
    expect(updateSelection([1, 3, 5], [3, 9], false)).toEqual([1, 5])
  })

  it('practises every chosen verb, including intentional duplicates', () => {
    const custom = [70, 207, 1, 150]
    const settings = { ...defaultSettings, filter: 'custom' as const, count: 10, custom }
    const pool = practicePool(verbs, settings, emptyProgress(), 0)
    expect(pool.map((verb) => verb.id)).toEqual([1, 70, 150, 207])
    const session = createPractice(pool, { ...settings, count: 50 })
    expect(session.map((exercise) => exercise.verb.id).sort((a, b) => a - b)).toEqual([
      1, 70, 150, 207,
    ])
    expect(practicePool(verbs, { ...settings, custom: [] }, emptyProgress(), 0)).toEqual([])
  })

  it('limits phonetics to the regular verbs of the selection', () => {
    const settings = {
      ...defaultSettings,
      filter: 'custom' as const,
      activity: 'phonetics' as const,
      custom: [1, 207],
    }
    expect(isSettings(settings)).toBe(true)
    const pool = practicePool(verbs, settings, emptyProgress(), 0)
    expect(pool.every((verb) => verb.type === 'regular')).toBe(true)
    expect(createPractice(pool, settings)).toHaveLength(pool.length)
  })

  it('rejects malformed stored selections', () => {
    expect(isSettings({ ...defaultSettings, custom: [1, 2] })).toBe(true)
    expect(isSettings({ ...defaultSettings, custom: [1, 1] })).toBe(false)
    expect(isSettings({ ...defaultSettings, custom: [0] })).toBe(false)
    expect(isSettings({ ...defaultSettings, custom: [224] })).toBe(false)
    expect(isSettings({ ...defaultSettings, custom: '1' })).toBe(false)
  })
})
