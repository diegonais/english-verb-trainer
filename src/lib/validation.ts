import type { Verb } from '../types/verb'

export type AnswerField = 'baseForm' | 'simplePast' | 'pastParticiple' | 'translations' | 'edSound'
export const fieldLabels: Record<AnswerField, string> = {
  baseForm: 'Forma base',
  simplePast: 'Pasado simple',
  pastParticiple: 'Participio pasado',
  translations: 'Traducción',
  edSound: 'Sonido de -ed',
}

export function normalize(value: string, translation = false): string {
  const normalized = value.trim().replace(/\s+/g, ' ').toLowerCase().normalize('NFC')
  return translation
    ? normalized.replace(
        /[áéíóúü]/g,
        (letter) => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' })[letter] ?? letter,
      )
    : normalized
}

// Only compound meanings present in the PDF; multiword expressions stay intact.
const translationAlternatives: Record<string, string[]> = {
  'traer llevar': ['traer', 'llevar'],
  'haber o tener': ['haber', 'tener'],
  'agarrar celebrar': ['agarrar', 'celebrar'],
  'saber conocer': ['saber', 'conocer'],
  'pegar engomar': ['pegar', 'engomar'],
  'arrojar tirar': ['arrojar', 'tirar'],
}

export function solutions(verb: Verb, field: AnswerField): string[] {
  if (field === 'edSound') return verb.edSound ? [verb.edSound] : []
  return field === 'baseForm' ? [verb.baseForm] : verb[field]
}

export function validateAnswer(verb: Verb, field: AnswerField, answer: string): boolean {
  const value = normalize(answer, field === 'translations')
  if (!value) return false
  return solutions(verb, field).some((literal) => {
    const expected = normalize(literal, field === 'translations')
    if (value === expected) return true
    if (field === 'baseForm')
      return expected
        .split(/[/,()]+/)
        .flatMap((part) => part.trim().split(/\s+/))
        .includes(value)
    return field === 'translations' && (translationAlternatives[expected]?.includes(value) ?? false)
  })
}
