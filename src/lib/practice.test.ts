import { describe, expect, it } from 'vitest'
import { createPractice, evaluateExercise, summarizeResults } from './practice'
import { solutions } from './validation'
import { verbs } from './verbs'

describe('practice lifecycle', () => {
  it('completes sessions of every size and filter with literal answers', () => {
    for (const filter of ['regular', 'irregular', 'mixed'] as const) {
      for (const count of [10, 20, 50]) {
        const session = createPractice(verbs, { filter, count, activity: 'forms' })
        const results = session.map((exercise) =>
          evaluateExercise(
            exercise,
            Object.fromEntries(
              exercise.hidden.map((field) => [field, solutions(exercise.verb, field)[0]]),
            ),
          ),
        )
        expect(summarizeResults(results)).toEqual({ total: count, correct: count, incorrect: 0 })
        expect(session.every((exercise) => exercise.hidden.length === 2)).toBe(true)
      }
    }
  })
  it('practices translations in both directions with injected randomness', () => {
    const settings = { filter: 'mixed', count: 10, activity: 'translation' } as const
    expect(
      createPractice(verbs, settings, () => 0).every(
        (exercise) => exercise.hidden[0] === 'translations',
      ),
    ).toBe(true)
    expect(
      createPractice(verbs, settings, () => 0.9).every(
        (exercise) => exercise.hidden[0] === 'baseForm',
      ),
    ).toBe(true)
  })
  it('records omitted and partial answers as errors without changing previous results', () => {
    const exercise = { verb: verbs[3], hidden: ['simplePast', 'pastParticiple'] as const }
    const mutableExercise = { ...exercise, hidden: [...exercise.hidden] }
    const partial = evaluateExercise(mutableExercise, {
      simplePast: 'bore',
      pastParticiple: 'wrong',
    })
    expect(partial.correct).toBe(false)
    expect(partial.fields.map((field) => field.correct)).toEqual([true, false])
    expect(evaluateExercise(mutableExercise, {}).correct).toBe(false)
    expect(partial.fields[1].answer).toBe('wrong')
    expect(summarizeResults([partial])).toEqual({ total: 1, correct: 0, incorrect: 1 })
  })
})
