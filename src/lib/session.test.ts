import { describe, expect, it } from 'vitest'
import { selectVerbs } from './session'
import { verbs } from './verbs'

describe('practice selection', () => {
  it('respects each filter and session length without repeating ids', () => {
    for (const filter of ['regular', 'irregular', 'mixed'] as const) {
      const session = selectVerbs(verbs, filter, 50)
      expect(session).toHaveLength(50)
      expect(new Set(session.map((verb) => verb.id)).size).toBe(50)
      expect(session.every((verb) => filter === 'mixed' || verb.type === filter)).toBe(true)
    }
  })

  it('uses injected randomness without changing the dataset', () => {
    const original = JSON.stringify(verbs)
    expect(selectVerbs(verbs, 'mixed', 10, () => 0)).toEqual(
      selectVerbs(verbs, 'mixed', 10, () => 0),
    )
    expect(JSON.stringify(verbs)).toBe(original)
  })

  it('retains intentional duplicates as separate records and handles short pools', () => {
    const pool = verbs.filter((verb) => verb.baseForm === 'Learn')
    expect(selectVerbs(pool, 'mixed', 10)).toHaveLength(2)
    expect(selectVerbs([], 'mixed', 10)).toEqual([])
  })
})
