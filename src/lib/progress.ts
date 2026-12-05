import type { ExerciseResult, PracticeSettings } from './practice'
import type { AnswerField } from './validation'
import type { Verb } from '../types/verb'

export interface VerbProgress {
  attempts: number
  correct: number
  streak: number
  lastCorrect: boolean
  lastPracticed: number
  dueAt: number
  errors: AnswerField[]
}
export interface Progress {
  sessions: number
  verbs: Record<string, VerbProgress>
}
export const defaultSettings: PracticeSettings = {
  filter: 'irregular',
  count: 10,
  activity: 'forms',
  mode: 'practice',
}
export function emptyProgress(): Progress {
  return { sessions: 0, verbs: {} }
}
const fields: AnswerField[] = [
  'baseForm',
  'simplePast',
  'pastParticiple',
  'translations',
  'edSound',
]
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
function integer(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

export function isSettings(value: unknown): value is PracticeSettings {
  return (
    record(value) &&
    typeof value.filter === 'string' &&
    typeof value.activity === 'string' &&
    typeof value.mode === 'string' &&
    ['regular', 'irregular', 'mixed', 'custom'].includes(String(value.filter)) &&
    [10, 20, 50].includes(Number(value.count)) &&
    typeof value.count === 'number' &&
    ['forms', 'translation', 'phonetics'].includes(String(value.activity)) &&
    ['practice', 'exam', 'review', 'spaced'].includes(String(value.mode)) &&
    (value.activity !== 'phonetics' || value.filter === 'regular' || value.filter === 'custom') &&
    (value.custom === undefined ||
      (Array.isArray(value.custom) &&
        value.custom.every((id) => integer(id) && id >= 1 && id <= 223) &&
        new Set(value.custom).size === value.custom.length))
  )
}
export function isProgress(value: unknown): value is Progress {
  return (
    record(value) &&
    integer(value.sessions) &&
    record(value.verbs) &&
    Object.entries(value.verbs).every(
      ([id, entry]) =>
        /^[1-9]\d*$/.test(id) &&
        Number(id) <= 223 &&
        record(entry) &&
        integer(entry.attempts) &&
        entry.attempts > 0 &&
        integer(entry.correct) &&
        entry.correct <= entry.attempts &&
        integer(entry.streak) &&
        entry.streak <= entry.correct &&
        typeof entry.lastCorrect === 'boolean' &&
        entry.lastCorrect === entry.streak > 0 &&
        integer(entry.lastPracticed) &&
        integer(entry.dueAt) &&
        entry.dueAt >= entry.lastPracticed &&
        Array.isArray(entry.errors) &&
        entry.errors.every((field) => fields.includes(field as AnswerField)) &&
        (entry.lastCorrect ? entry.errors.length === 0 : entry.errors.length > 0),
    )
  )
}

export function mastery(
  entry?: VerbProgress,
): 'Sin practicar' | 'Por repasar' | 'En práctica' | 'Aprendido' {
  if (!entry) return 'Sin practicar'
  if (!entry.lastCorrect) return 'Por repasar'
  return entry.streak >= 3 ? 'Aprendido' : 'En práctica'
}

export function recordResults(
  progress: Progress,
  results: readonly ExerciseResult[],
  now: number,
): Progress {
  const next: Progress = { sessions: progress.sessions + 1, verbs: { ...progress.verbs } }
  for (const result of results) {
    const previous = next.verbs[result.exercise.verb.id]
    const streak = result.correct ? (previous?.streak ?? 0) + 1 : 0
    const days = result.correct ? [1, 3, 7, 14, 30][Math.min(streak - 1, 4)] : 0
    next.verbs[result.exercise.verb.id] = {
      attempts: (previous?.attempts ?? 0) + 1,
      correct: (previous?.correct ?? 0) + Number(result.correct),
      streak,
      lastCorrect: result.correct,
      lastPracticed: now,
      dueAt: now + days * 86_400_000,
      errors: result.fields.filter((field) => !field.correct).map((field) => field.field),
    }
  }
  return next
}

export function practicePool(
  source: readonly Verb[],
  settings: PracticeSettings,
  progress: Progress,
  now: number,
): Verb[] {
  return source.filter((verb) => {
    if (settings.filter === 'custom') {
      if (!settings.custom?.includes(verb.id)) return false
    } else if (settings.filter !== 'mixed' && verb.type !== settings.filter) return false
    if (settings.activity === 'phonetics' && verb.type !== 'regular') return false
    const entry = progress.verbs[verb.id]
    if (settings.mode === 'review') return entry?.lastCorrect === false
    if (settings.mode === 'spaced') return entry !== undefined && entry.dueAt <= now
    return true
  })
}

export function progressSummary(progress: Progress, source: readonly Verb[]) {
  const levels = { 'Sin practicar': 0, 'Por repasar': 0, 'En práctica': 0, Aprendido: 0 }
  let attempts = 0
  let correct = 0
  for (const verb of source) {
    const entry = progress.verbs[verb.id]
    levels[mastery(entry)]++
    attempts += entry?.attempts ?? 0
    correct += entry?.correct ?? 0
  }
  return {
    levels,
    attempts,
    correct,
    incorrect: attempts - correct,
    accuracy: attempts ? Math.round((correct / attempts) * 100) : 0,
  }
}
