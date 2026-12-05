import type { Verb } from '../types/verb'
import { selectVerbs } from './session'
import { validateAnswer, type AnswerField } from './validation'

export interface PracticeSettings {
  filter: 'regular' | 'irregular' | 'mixed' | 'custom'
  count: number
  /** Verb ids chosen by the user for the custom filter. */
  custom?: number[]
  activity: 'forms' | 'translation' | 'phonetics'
  mode?: 'practice' | 'exam' | 'review' | 'spaced'
}
export interface Exercise {
  verb: Verb
  hidden: AnswerField[]
}
export interface FieldResult {
  field: AnswerField
  answer: string
  correct: boolean
}
export interface ExerciseResult {
  exercise: Exercise
  fields: FieldResult[]
  correct: boolean
}

export function createPractice(
  source: readonly Verb[],
  settings: PracticeSettings,
  random: () => number = Math.random,
): Exercise[] {
  const eligible =
    settings.activity === 'phonetics' ? source.filter((verb) => verb.type === 'regular') : source
  // A custom session practises every chosen verb; the pool is already filtered by id.
  const custom = settings.filter === 'custom'
  return selectVerbs(
    eligible,
    settings.filter === 'custom' ? 'mixed' : settings.filter,
    custom ? eligible.length : settings.count,
    random,
  ).map((verb) => {
    const hidden: AnswerField[] =
      settings.activity === 'phonetics'
        ? ['edSound']
        : settings.activity === 'translation'
          ? [random() < 0.5 ? 'translations' : 'baseForm']
          : (
              [
                ['simplePast', 'pastParticiple'],
                ['baseForm', 'pastParticiple'],
                ['baseForm', 'simplePast'],
              ] satisfies AnswerField[][]
            )[Math.floor(random() * 3)]
    return { verb, hidden }
  })
}

export function evaluateExercise(
  exercise: Exercise,
  answers: Partial<Record<AnswerField, string>>,
): ExerciseResult {
  const fields = exercise.hidden.map((field) => ({
    field,
    answer: answers[field] ?? '',
    correct: validateAnswer(exercise.verb, field, answers[field] ?? ''),
  }))
  return { exercise, fields, correct: fields.every((field) => field.correct) }
}

export function summarizeResults(results: readonly ExerciseResult[]) {
  const correct = results.filter((result) => result.correct).length
  return { correct, incorrect: results.length - correct, total: results.length }
}
