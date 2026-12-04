import type { Verb } from '../../types/verb'
import { speakableBaseForm } from '../../lib/voice'
import { useSpeech } from './useSpeech'
import { SecondaryButton } from './Button'

export function Pronunciation({ verb }: { verb: Verb }) {
  const { available, speak, error } = useSpeech()
  return (
    <div className="mt-4 border-t border-rule pt-3">
      <p className="meta">Pronunciación</p>
      {!available ? (
        <p className="mt-2 rounded-sm bg-paper-sunken px-4 py-3 text-sm text-ink-soft">
          No hay una voz inglesa disponible en este navegador.
        </p>
      ) : (
        <>
          <div className="mt-2 flex flex-wrap gap-2">
            {[
              { label: 'Escuchar forma base', text: speakableBaseForm(verb.baseForm) },
              { label: 'Escuchar pasado', text: verb.simplePast.join(', ') },
              { label: 'Escuchar participio', text: verb.pastParticiple.join(', ') },
            ].map((item) => (
              <SecondaryButton key={item.label} icon="play" onClick={() => speak([item.text])}>
                {item.label}
              </SecondaryButton>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-soft">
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
