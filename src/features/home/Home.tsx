import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { verbs } from '../../lib/verbs'
import type { PracticeSettings } from '../../lib/practice'
import { practicePool, type Progress } from '../../lib/progress'

const modes = [
  { value: 'irregular', title: 'Irregulares', description: 'Las formas que hay que memorizar.' },
  { value: 'regular', title: 'Regulares', description: 'Practica las formas con terminación -ed.' },
  { value: 'mixed', title: 'Mixto', description: 'Todo el listado, en orden aleatorio.' },
] as const

export function Home({
  onStart,
  settings,
  onSettingsChange,
  progress,
  onProgress,
  onCatalog,
}: {
  onStart: (settings: PracticeSettings) => void
  settings: PracticeSettings
  onSettingsChange: (settings: PracticeSettings) => void
  progress: Progress
  onProgress: () => void
  onCatalog: () => void
}) {
  const { filter, count, activity, mode = 'practice' } = settings
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const refresh = () => setNow(Date.now())
    const timer = window.setInterval(refresh, 60_000)
    window.addEventListener('focus', refresh)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  const available = practicePool(verbs, settings, progress, now).length
  function update(patch: Partial<PracticeSettings>) {
    onSettingsChange({ ...settings, ...patch })
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onStart({ filter, count, activity, mode })
      }}
    >
      <p className="meta">223 verbos · 154 irregulares · 69 regulares</p>
      <h1 className="mt-4 font-display text-4xl leading-tight md:text-5xl">
        ¿Qué <em>practicamos</em> hoy?
      </h1>
      <button type="button" onClick={onProgress} className="mt-3 min-h-11 text-pen-blue underline">
        Ver mi progreso
      </button>
      <div className="mt-3 border-y border-rule py-2">
        <button type="button" onClick={onCatalog} className="min-h-11 text-pen-blue underline">
          Listado de verbos
        </button>
        <p className="pb-2 text-sm text-ink-soft">
          Consulta las conjugaciones y traducciones sin iniciar una sesión.
        </p>
      </div>
      <fieldset className="mt-4">
        <legend className="meta mb-2">Modo de sesión</legend>
        <div className="grid grid-cols-2 gap-1 rounded-md bg-paper-sunken p-1">
          {(
            [
              { value: 'practice', label: 'Práctica' },
              { value: 'exam', label: 'Examen' },
              { value: 'review', label: 'Errores' },
              { value: 'spaced', label: 'Revisiones' },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={mode === option.value}
              onClick={() => update({ mode: option.value })}
              className={`min-h-11 rounded-sm px-2 ${mode === option.value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {mode === 'exam'
            ? 'Corrección al terminar. Sin pistas ni pronunciación durante el examen.'
            : mode === 'review'
              ? 'Practica los verbos cuyo último intento fue incorrecto.'
              : mode === 'spaced'
                ? 'Repasa los verbos que ya tienen una revisión pendiente.'
                : 'Recibe la corrección después de cada respuesta.'}
        </p>
      </fieldset>
      <fieldset className="mt-7 border-t border-ink">
        <legend className="sr-only">Tipo de verbos</legend>
        {modes.map((verbMode, index) => (
          <label
            key={verbMode.value}
            className="relative grid cursor-pointer grid-cols-[28px_1fr_auto] items-center gap-x-3 border-b border-rule py-4 pl-3 has-[:checked]:border-l-3 has-[:checked]:border-l-ink"
          >
            <input
              className="peer sr-only"
              type="radio"
              name="filter"
              value={verbMode.value}
              checked={filter === verbMode.value}
              disabled={activity === 'phonetics' && verbMode.value !== 'regular'}
              onChange={() => update({ filter: verbMode.value })}
            />
            <span className="meta">0{index + 1}</span>
            <span className="font-display text-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-pen-blue">
              <span className={filter === verbMode.value ? 'bg-marker' : ''}>{verbMode.title}</span>
            </span>
            <span className="meta">
              {
                verbs.filter((verb) => verbMode.value === 'mixed' || verb.type === verbMode.value)
                  .length
              }
            </span>
            <span className="col-start-2 col-end-4 mt-1 text-sm text-ink-soft">
              {verbMode.description}
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="mt-6">
        <legend className="meta mb-2">Practicar</legend>
        <div className="flex gap-1 rounded-md bg-paper-sunken p-1">
          {(['forms', 'translation', 'phonetics'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={activity === value}
              onClick={() =>
                update({ activity: value, ...(value === 'phonetics' ? { filter: 'regular' } : {}) })
              }
              className={`min-h-11 flex-1 rounded-sm px-3 ${activity === value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
            >
              {value === 'forms' ? 'Formas' : value === 'translation' ? 'Traducción' : 'Sonido -ed'}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="mt-6">
        <legend className="meta mb-2">Verbos por sesión</legend>
        <div className="flex gap-1 rounded-md bg-paper-sunken p-1">
          {[10, 20, 50].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={count === value}
              onClick={() => update({ count: value })}
              className={`min-h-11 flex-1 rounded-sm ${count === value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
      {activity === 'phonetics' && (
        <p className="mt-3 text-sm text-ink-soft">
          Solo regulares. La clasificación se conserva tal como aparece en el PDF.
        </p>
      )}
      <p role="status" className="mt-4 text-sm text-ink-soft">
        {available
          ? `${Math.min(available, count)} verbos en esta sesión${available < count ? ' (todos los disponibles)' : ''}.`
          : mode === 'review'
            ? 'No hay errores pendientes con estos filtros.'
            : 'No hay revisiones pendientes con estos filtros.'}
      </p>
      <p className="mt-2 text-sm text-ink-soft">
        El progreso se registra al completar la sesión y se guarda solo en este dispositivo.
      </p>
      <div className="action-footer">
        <Button
          type="submit"
          disabled={!available}
          className="disabled:cursor-not-allowed disabled:opacity-50"
        >
          Empezar sesión <span className="ml-3 hidden font-mono text-xs md:inline">Enter</span>
        </Button>
      </div>
    </form>
  )
}
