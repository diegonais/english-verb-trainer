import type { Verb } from '../../types/verb'
import { speakableBaseForm } from '../../lib/voice'
import { useSpeech } from './useSpeech'

export function Pronunciation({ verb }: { verb: Verb }) {
  const { available, speak, error } = useSpeech()
  return (
    <div className="mt-4 border-t border-rule pt-3">
      <p className="meta">Pronunciación</p>
      {!available ? (
        <p className="mt-2 text-sm text-ink-soft">
          No hay una voz inglesa disponible en este navegador.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-x-4">
            {[
              { label: 'Escuchar forma base', text: speakableBaseForm(verb.baseForm) },
              { label: 'Escuchar pasado', text: verb.simplePast.join(', ') },
              { label: 'Escuchar participio', text: verb.pastParticiple.join(', ') },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => speak([item.text])}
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
