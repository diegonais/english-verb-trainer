import { describe, expect, it } from 'vitest'
import {
  defaultSettings,
  emptyProgress,
  isProgress,
  isSettings,
  mastery,
  practicePool,
  progressSummary,
  recordResults,
} from './progress'
import { createPractice, evaluateExercise } from './practice'
import { readStored, writeStored, storageKeys } from './storage'
import { verbs } from './verbs'

const now = 1_800_000_000_000
const exercise = { verb: verbs[0], hidden: ['simplePast'] as const }
function result(correct: boolean) {
  return evaluateExercise(
    { ...exercise, hidden: [...exercise.hidden] },
    { simplePast: correct ? verbs[0].simplePast[0] : 'wrong' },
  )
}

describe('progress and spaced review', () => {
  it('counts only completed sessions without mutating earlier data', () => {
    const initial = emptyProgress()
    const next = recordResults(initial, [result(true)], now)
    expect(initial).toEqual(emptyProgress())
    expect(next.sessions).toBe(1)
    expect(next.verbs[1].attempts).toBe(1)
    expect(progressSummary(next, verbs)).toMatchObject({
      attempts: 1,
      correct: 1,
      incorrect: 0,
      accuracy: 100,
    })
    expect(progressSummary(initial, verbs).levels['Sin practicar']).toBe(223)
  })
  it('advances intervals and mastery then resets both on error', () => {
    let progress = emptyProgress()
    expect(mastery()).toBe('Sin practicar')
    for (const [index, days] of [1, 3, 7, 14, 30, 30].entries()) {
      progress = recordResults(progress, [result(true)], now)
      expect(progress.verbs[1].dueAt).toBe(now + days * 86_400_000)
      expect(mastery(progress.verbs[1])).toBe(index < 2 ? 'En práctica' : 'Aprendido')
    }
    progress = recordResults(progress, [result(false)], now)
    expect(mastery(progress.verbs[1])).toBe('Por repasar')
    expect(progress.verbs[1]).toMatchObject({ streak: 0, dueAt: now, errors: ['simplePast'] })
    progress = recordResults(progress, [result(true)], now)
    expect(progress.verbs[1]).toMatchObject({ streak: 1, dueAt: now + 86_400_000, errors: [] })
  })
  it('selects errors and due reviews at the exact boundary and respects filters', () => {
    const progress = recordResults(emptyProgress(), [result(true)], now)
    const settings = { ...defaultSettings, filter: 'mixed', mode: 'spaced' } as const
    expect(practicePool(verbs, settings, progress, now)).toHaveLength(0)
    expect(practicePool(verbs, settings, progress, now + 86_400_000)).toEqual([verbs[0]])
    expect(
      practicePool(verbs, { ...settings, filter: 'regular' }, progress, now + 86_400_000),
    ).toHaveLength(0)
    const failed = recordResults(progress, [result(false)], now)
    expect(practicePool(verbs, { ...settings, mode: 'review' }, failed, now)).toEqual([verbs[0]])
    expect(practicePool(verbs, settings, failed, now)).toEqual([verbs[0]])
  })
  it('round trips progress and preferences through storage', () => {
    const entries = new Map<string, string>()
    const storage = {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => {
        entries.set(key, value)
      },
    }
    const progress = recordResults(emptyProgress(), [result(false)], now)
    writeStored(storageKeys.progress, progress, storage)
    writeStored(storageKeys.preferences, defaultSettings, storage)
    expect(readStored(storageKeys.progress, emptyProgress(), isProgress, storage)).toEqual(progress)
    expect(readStored(storageKeys.preferences, defaultSettings, isSettings, storage)).toEqual(
      defaultSettings,
    )
  })
  it('rejects corrupt schemas, invalid ids, counters and preferences', () => {
    expect(isProgress(null)).toBe(false)
    expect(isProgress({ sessions: -1, verbs: {} })).toBe(false)
    const valid = recordResults(emptyProgress(), [result(false)], now)
    for (const patch of [
      { attempts: -1 },
      { correct: 10 },
      { streak: 1 },
      { errors: ['unknown'] },
      { dueAt: 0 },
    ]) {
      expect(isProgress({ ...valid, verbs: { 1: { ...valid.verbs[1], ...patch } } })).toBe(false)
    }
    expect(isProgress({ ...valid, verbs: { 999: valid.verbs[1] } })).toBe(false)
    expect(isSettings({ ...defaultSettings, count: '10' })).toBe(false)
    expect(isSettings({ ...defaultSettings, filter: ['irregular'] })).toBe(false)
    expect(isSettings({ ...defaultSettings, mode: ['exam'] })).toBe(false)
    expect(isSettings({ ...defaultSettings, activity: 'phonetics' })).toBe(false)
    expect(isSettings({ ...defaultSettings, filter: 'regular', activity: 'phonetics' })).toBe(true)
  })
  it('keeps phonetic practice limited to literal regular classifications', () => {
    const session = createPractice(verbs, { filter: 'mixed', activity: 'phonetics', count: 50 })
    expect(session).toHaveLength(50)
    for (const item of session) {
      expect(item.verb.type).toBe('regular')
      expect(item.hidden).toEqual(['edSound'])
      expect(evaluateExercise(item, { edSound: item.verb.edSound ?? '' }).correct).toBe(true)
    }
  })
})
