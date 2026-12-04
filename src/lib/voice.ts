/** Minimal shape of SpeechSynthesisVoice used to rank voices (testable without a browser). */
export interface VoiceInfo {
  name: string
  lang: string
  localService: boolean
  default?: boolean
}

const natural = /natural|neural|online|enhanced|premium|siri|wavenet/i
const robotic = /espeak|desktop|compact|novelty/i

export function isEnglishVoice(voice: VoiceInfo): boolean {
  return /^en([-_]|$)/i.test(voice.lang)
}

/** Higher is better: prefers natural-sounding US/UK English voices that work in the current network state. */
export function voiceScore(voice: VoiceInfo, online: boolean): number {
  const lang = voice.lang.replace('_', '-').toLowerCase()
  let score = lang === 'en-us' ? 30 : lang === 'en-gb' ? 20 : 0
  if (natural.test(voice.name)) score += 50
  else if (/google/i.test(voice.name)) score += 40
  if (robotic.test(voice.name)) score -= 25
  if (!voice.localService && !online) score -= 100
  if (voice.default) score += 1
  return score
}

/** English voices ordered from best to worst; the input order breaks ties. */
export function rankVoices<T extends VoiceInfo>(voices: readonly T[], online: boolean): T[] {
  return voices
    .filter(isEnglishVoice)
    .map((voice, index) => ({ voice, index, score: voiceScore(voice, online) }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ voice }) => voice)
}

/** Text read for a base form: drops the PDF's separators so the voice reads each word. */
export function speakableBaseForm(baseForm: string): string {
  return baseForm
    .replace(/[/,()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** A piece of displayed text; `word` is the index of the spoken word it shows, if any. */
export interface SpokenSegment {
  text: string
  word?: number
}

/** One word to speak and the silence (ms) to leave after it. */
export interface SpokenWord {
  text: string
  pause: number
}

export interface PronunciationPlan {
  /** Segments of each field, in the same order as the input, for highlighting. */
  fields: SpokenSegment[][]
  words: SpokenWord[]
}

/** Pause between words of the same form (e.g. "Burnt / Burned"). */
export const wordPause = 350
/** Longer pause between forms (base form → past → participle). */
export const formPause = 750

const wordPattern = /\p{L}+(?:'\p{L}+)*/gu

/**
 * Splits literal texts into words spoken one at a time, keeping the separators
 * (slashes, commas, parentheses) only for display.
 */
export function pronunciationPlan(texts: readonly string[]): PronunciationPlan {
  const words: SpokenWord[] = []
  const fields = texts.map((text) => {
    const segments: SpokenSegment[] = []
    let last = 0
    for (const match of text.matchAll(wordPattern)) {
      if (match.index > last) segments.push({ text: text.slice(last, match.index) })
      segments.push({ text: match[0], word: words.length })
      words.push({ text: match[0], pause: wordPause })
      last = match.index + match[0].length
    }
    if (last < text.length) segments.push({ text: text.slice(last) })
    if (words.length) words[words.length - 1].pause = formPause
    return segments
  })
  if (words.length) words[words.length - 1].pause = 0
  return { fields, words }
}
