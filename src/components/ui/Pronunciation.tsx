import { useEffect, useState } from 'react'
import type { Verb } from '../../types/verb'

export function Pronunciation({ verb }: { verb: Verb }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [error, setError] = useState('')
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window
  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    const refresh = () =>
      setVoices(synth.getVoices().filter((voice) => /^en([-_]|$)/i.test(voice.lang)))
    refresh()
    synth.addEventListener('voiceschanged', refresh)
    return () => {
      synth.removeEventListener('voiceschanged', refresh)
      synth.cancel()
    }
  }, [supported])
  function speak(text: string) {
    const voice = voices[0]
    if (!supported || !voice) return
    setError('')
    const synth = window.speechSynthesis
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = voice
    utterance.lang = voice.lang
    utterance.onerror = (event) => {
      if (event.error !== 'canceled' && event.error !== 'interrupted')
        setError('No se pudo reproducir la pronunciación.')
    }
    synth.speak(utterance)
  }
  return (
    <div className="mt-4 border-t border-rule pt-3">
      <p className="meta">Pronunciación</p>
      {!supported || !voices.length ? (
        <p className="mt-2 text-sm text-ink-soft">
          No hay una voz inglesa disponible en este navegador.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-4">
            {[
              { label: 'Escuchar forma base', text: verb.baseForm.replace(/[/,()]/g, ' ') },
              { label: 'Escuchar pasado', text: verb.simplePast.join(', ') },
              { label: 'Escuchar participio', text: verb.pastParticiple.join(', ') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => speak(item.text)}
                className="min-h-11 text-sm underline"
              >
                {item.label}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-soft">
            La disponibilidad sin conexión depende de las voces del dispositivo.
          </p>
        </>
      )}
      {error && (
        <p role="status" className="mt-2 text-sm text-pen-red">
          {error}
        </p>
      )}
    </div>
  )
}
