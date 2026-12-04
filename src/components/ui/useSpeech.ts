import { useEffect, useRef, useState } from 'react'
import { rankVoices, type SpokenWord } from '../../lib/voice'

const supported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

/** Rate used for words read one at a time: slightly slower than normal speech. */
const sequenceRate = 0.8
/** Some engines never fire `end`; continue after this long without it. */
const wordTimeout = 3000

/** English speech synthesis with the most natural voice available on the device. */
export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [error, setError] = useState('')
  // Each playback gets an id; callbacks from older playbacks are ignored.
  const run = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const refresh = () => setVoices(synth.getVoices())
    refresh()
    synth.addEventListener('voiceschanged', refresh)
    return () => {
      synth.removeEventListener('voiceschanged', refresh)
      run.current += 1
      window.clearTimeout(timer.current)
      synth.cancel()
    }
  }, [])
  const available = supported && voices.some((voice) => /^en([-_]|$)/i.test(voice.lang))

  function utterance(text: string, voice: SpeechSynthesisVoice, rate: number) {
    const result = new SpeechSynthesisUtterance(text)
    result.voice = voice
    result.lang = voice.lang
    result.rate = rate
    return result
  }

  function reportError(event: SpeechSynthesisErrorEvent) {
    if (event.error !== 'canceled' && event.error !== 'interrupted')
      setError('No se pudo reproducir la pronunciación.')
  }

  /** Stops anything that is playing. */
  function stop() {
    run.current += 1
    window.clearTimeout(timer.current)
    if (supported) window.speechSynthesis.cancel()
  }

  /** Speaks each text in order, replacing anything that is still playing. */
  function speak(texts: readonly string[]) {
    const [voice] = rankVoices(voices, navigator.onLine)
    if (!supported || !voice) return
    stop()
    setError('')
    for (const text of texts) {
      const item = utterance(text, voice, 0.9)
      item.onerror = reportError
      window.speechSynthesis.speak(item)
    }
  }

  /**
   * Speaks words one at a time with a pause after each, reporting the index of the word
   * being spoken (`null` when playback ends or stops). Replaces anything still playing.
   */
  function speakWords(words: readonly SpokenWord[], onWord: (index: number | null) => void) {
    const [voice] = rankVoices(voices, navigator.onLine)
    if (!supported || !voice) return
    stop()
    setError('')
    const id = run.current
    const next = (index: number) => {
      if (run.current !== id) return
      if (index >= words.length) {
        onWord(null)
        return
      }
      let done = false
      const advance = () => {
        if (done || run.current !== id) return
        done = true
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => next(index + 1), words[index].pause)
      }
      const item = utterance(words[index].text, voice, sequenceRate)
      item.onstart = () => {
        if (run.current === id) onWord(index)
      }
      item.onend = advance
      item.onerror = (event) => {
        if (run.current !== id) return
        reportError(event)
        run.current += 1
        onWord(null)
      }
      onWord(index)
      window.speechSynthesis.speak(item)
      timer.current = window.setTimeout(advance, wordTimeout)
    }
    next(0)
  }

  return { available, speak, speakWords, stop, error }
}
