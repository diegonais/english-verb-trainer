import { describe, expect, it } from 'vitest'
import {
  formPause,
  pronunciationPlan,
  rankVoices,
  speakableBaseForm,
  wordPause,
  type VoiceInfo,
} from './voice'

const voice = (name: string, lang: string, localService = true): VoiceInfo => ({
  name,
  lang,
  localService,
})

describe('rankVoices', () => {
  it('keeps only English voices and prefers US English over other accents', () => {
    const ranked = rankVoices(
      [
        voice('Microsoft Raul', 'es-MX'),
        voice('inglés Australia', 'en_AU'),
        voice('inglés Reino Unido', 'en_GB'),
        voice('inglés Estados Unidos', 'en_US'),
      ],
      true,
    )
    expect(ranked.map((item) => item.lang)).toEqual(['en_US', 'en_GB', 'en_AU'])
  })

  it('prefers natural and Google voices over robotic desktop voices', () => {
    const ranked = rankVoices(
      [
        voice('Microsoft David Desktop - English (United States)', 'en-US'),
        voice('Google US English', 'en-US', false),
        voice('Microsoft Aria Online (Natural) - English (United States)', 'en-US', false),
      ],
      true,
    )
    expect(ranked.map((item) => item.name)).toEqual([
      'Microsoft Aria Online (Natural) - English (United States)',
      'Google US English',
      'Microsoft David Desktop - English (United States)',
    ])
  })

  it('falls back to local voices when offline', () => {
    const ranked = rankVoices(
      [voice('Google US English', 'en-US', false), voice('Microsoft Zira', 'en-US')],
      false,
    )
    expect(ranked[0].name).toBe('Microsoft Zira')
  })
})

describe('speakableBaseForm', () => {
  it('reads composite base forms word by word without changing the dataset', () => {
    expect(speakableBaseForm('Be/ am, are, is')).toBe('Be am are is')
    expect(speakableBaseForm('Do (Does)')).toBe('Do Does')
  })
})

describe('pronunciationPlan', () => {
  it('speaks each word separately with a longer pause between forms', () => {
    const { words } = pronunciationPlan(['Burn', 'Burnt / Burned', 'Burnt / Burned'])
    expect(words).toEqual([
      { text: 'Burn', pause: formPause },
      { text: 'Burnt', pause: wordPause },
      { text: 'Burned', pause: formPause },
      { text: 'Burnt', pause: wordPause },
      { text: 'Burned', pause: 0 },
    ])
  })

  it('keeps the literal separators for display and maps words to their index', () => {
    const { fields, words } = pronunciationPlan(['Be/ am, are, is', 'Was / Were'])
    expect(fields[0]).toEqual([
      { text: 'Be', word: 0 },
      { text: '/ ' },
      { text: 'am', word: 1 },
      { text: ', ' },
      { text: 'are', word: 2 },
      { text: ', ' },
      { text: 'is', word: 3 },
    ])
    expect(fields[1].map((segment) => segment.text).join('')).toBe('Was / Were')
    expect(words.map((word) => word.text)).toEqual(['Be', 'am', 'are', 'is', 'Was', 'Were'])
  })

  it('handles parentheses and texts without words', () => {
    const { fields, words } = pronunciationPlan(['Do (Does)', ''])
    expect(fields[0]).toEqual([
      { text: 'Do', word: 0 },
      { text: ' (' },
      { text: 'Does', word: 1 },
      { text: ')' },
    ])
    expect(fields[1]).toEqual([])
    expect(words.at(-1)?.pause).toBe(0)
  })
})
