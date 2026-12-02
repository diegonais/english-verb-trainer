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
