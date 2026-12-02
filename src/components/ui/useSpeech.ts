import { useEffect, useState } from 'react'
import { rankVoices } from '../../lib/voice'

const supported =
  typeof window !== 'undefined' &&
  'speechSynthesis' in window &&
  'SpeechSynthesisUtterance' in window

/** English speech synthesis with the most natural voice available on the device. */
export function useSpeech() {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const refresh = () => setVoices(synth.getVoices())
    refresh()
    synth.addEventListener('voiceschanged', refresh)
    return () => {
      synth.removeEventListener('voiceschanged', refresh)
      synth.cancel()
    }
  }, [])
  const available = supported && voices.some((voice) => /^en([-_]|$)/i.test(voice.lang))

  /** Speaks each text in order, replacing anything that is still playing. */
  function speak(texts: readonly string[]) {
    const [voice] = rankVoices(voices, navigator.onLine)
    if (!supported || !voice) return
    setError('')
    const synth = window.speechSynthesis
    synth.cancel()
    for (const text of texts) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.voice = voice
      utterance.lang = voice.lang
      utterance.rate = 0.9
      utterance.onerror = (event) => {
        if (event.error !== 'canceled' && event.error !== 'interrupted')
          setError('No se pudo reproducir la pronunciación.')
      }
      synth.speak(utterance)
    }
  }

  return { available, speak, error }
}
