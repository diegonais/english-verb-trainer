import { describe, expect, it } from 'vitest'
import { normalize, solutions, validateAnswer } from './validation'
import { verbs } from './verbs'

function verb(id: number) {
  return verbs.find((entry) => entry.id === id)!
}

describe('literal PDF answer validation', () => {
  it('normalizes whitespace and case without accepting empty answers', () => {
    expect(normalize('  Dar   ZANCADAS ')).toBe('dar zancadas')
    expect(validateAnswer(verb(126), 'translations', '  DAR   ZANCADAS ')).toBe(true)
    expect(validateAnswer(verb(126), 'translations', 'dar')).toBe(false)
    expect(validateAnswer(verb(126), 'translations', '   ')).toBe(false)
  })
  it('accepts every literal solution across all 223 records', () => {
    for (const entry of verbs) {
      for (const field of ['baseForm', 'simplePast', 'pastParticiple', 'translations'] as const) {
        for (const answer of solutions(entry, field))
          expect(validateAnswer(entry, field, answer)).toBe(true)
      }
    }
  })
  it('accepts any listed variant and rejects invented conjugations', () => {
    expect(validateAnswer(verb(4), 'pastParticiple', 'borne')).toBe(true)
    expect(validateAnswer(verb(4), 'pastParticiple', 'born')).toBe(true)
    expect(validateAnswer(verb(4), 'pastParticiple', 'beared')).toBe(false)
    expect(solutions(verb(4), 'pastParticiple')).toEqual(['Borne', 'Born'])
  })
  it('accepts individual compound base forms', () => {
    for (const answer of ['be', 'am', 'are', 'is'])
      expect(validateAnswer(verb(3), 'baseForm', answer)).toBe(true)
    for (const answer of ['do', 'does'])
      expect(validateAnswer(verb(33), 'baseForm', answer)).toBe(true)
    for (const answer of ['go', 'goes'])
      expect(validateAnswer(verb(52), 'baseForm', answer)).toBe(true)
    expect(solutions(verb(3), 'baseForm')).toEqual(['Be/ am, are, is'])
  })
  it('ignores Spanish accents but keeps ñ distinct', () => {
    expect(normalize('OÍR', true)).toBe('oir')
    expect(normalize('oi\u0301r', true)).toBe('oir')
    expect(normalize('enseñar', true)).not.toBe(normalize('ensenar', true))
    const hearing = verbs.find((entry) => entry.translations.includes('Oir'))!
    expect(validateAnswer(hearing, 'translations', 'oír')).toBe(true)
  })
  it('splits compound meanings without breaking complete expressions', () => {
    for (const answer of ['traer', 'llevar'])
      expect(validateAnswer(verb(17), 'translations', answer)).toBe(true)
    expect(validateAnswer(verb(4), 'translations', 'dar a luz')).toBe(true)
    expect(validateAnswer(verb(4), 'translations', 'luz')).toBe(false)
    expect(validateAnswer(verb(146), 'translations', 'puesto')).toBe(false)
  })
  it('preserves original class spellings', () => {
    expect(validateAnswer(verb(214), 'simplePast', 'planed')).toBe(true)
    expect(validateAnswer(verb(214), 'simplePast', 'planned')).toBe(false)
    expect(solutions(verb(201), 'translations')).toEqual(['Retar', 'Retar'])
  })
})
