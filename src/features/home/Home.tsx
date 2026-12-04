import { useEffect, useState } from 'react'
import { Button } from '../../components/ui/Button'
import { Shortcut } from '../../components/ui/Shortcut'
import { verbs } from '../../lib/verbs'
import type { PracticeSettings } from '../../lib/practice'
import { practicePool, progressSummary, type Progress } from '../../lib/progress'

const modes = [
  { value: 'irregular', title: 'Irregulares', description: 'Las formas que hay que memorizar.' },
  { value: 'regular', title: 'Regulares', description: 'Practica las formas con terminación -ed.' },
  { value: 'mixed', title: 'Mixto', description: 'Todo el listado, en orden aleatorio.' },
] as const

const sessionModes = [
  { value: 'practice', label: 'Práctica' },
  { value: 'exam', label: 'Examen' },
  { value: 'review', label: 'Errores' },
  { value: 'spaced', label: 'Revisiones' },
] as const

const segment = (active: boolean) =>
  `min-h-11 rounded-sm px-2 whitespace-nowrap ${active ? 'bg-ink text-paper' : 'text-ink-soft'}`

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
  const summary = progressSummary(progress, verbs)
  const pendingReviews = practicePool(
    verbs,
    { filter: 'mixed', count, activity: 'forms', mode: 'spaced' },
    progress,
    now,
  ).length
  function update(patch: Partial<PracticeSettings>) {
    onSettingsChange({ ...settings, ...patch })
  }

  return (
    <form
      className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 2xl:gap-24"
      onSubmit={(event) => {
        event.preventDefault()
        onStart({ filter, count, activity, mode })
      }}
    >
      <div className="lg:sticky lg:top-10 lg:self-start">
        <p className="meta">223 verbos · 154 irregulares · 69 regulares</p>
        <h1 className="mt-4 font-display text-4xl leading-tight md:text-5xl 2xl:text-6xl">
          ¿Qué <em>practicamos</em> hoy?
        </h1>
        <nav aria-label="Consulta" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <Shortcut
            title="Mi progreso"
            detail={
              progress.sessions
                ? `${progress.sessions} ${progress.sessions === 1 ? 'sesión' : 'sesiones'} · ${summary.accuracy} %`
                : 'Sin sesiones aún'
            }
            onClick={onProgress}
          />
          <Shortcut title="Listado de verbos" detail="223 verbos" onClick={onCatalog} />
        </nav>
        <section aria-labelledby="notebook-title" className="mt-10 hidden lg:block">
          <h2 id="notebook-title" className="meta">
            Tu cuaderno
          </h2>
          <dl className="mt-2 divide-y divide-rule border-y border-rule">
            {(
              [
                ['Verbos aprendidos', summary.levels.Aprendido],
                ['Errores por repasar', summary.levels['Por repasar']],
                ['Revisiones pendientes', pendingReviews],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-ink-soft">{label}</dt>
                <dd className="font-display text-2xl">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            El progreso se guarda solo en este dispositivo.
          </p>
        </section>
      </div>

      <div className="mt-8 lg:mt-0">
        <fieldset>
          <legend className="meta mb-2">Modo de sesión</legend>
          <div className="grid grid-cols-2 gap-1 rounded-md bg-paper-sunken p-1 md:grid-cols-4">
            {sessionModes.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={mode === option.value}
                onClick={() => update({ mode: option.value })}
                className={segment(mode === option.value)}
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

        <div className="mt-6 grid gap-6 md:grid-cols-[3fr_2fr] md:gap-4">
          <fieldset>
            <legend className="meta mb-2">Practicar</legend>
            <div className="flex gap-1 rounded-md bg-paper-sunken p-1">
              {(['forms', 'translation', 'phonetics'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={activity === value}
                  onClick={() =>
                    update({
                      activity: value,
                      ...(value === 'phonetics' ? { filter: 'regular' } : {}),
                    })
                  }
                  className={`flex-1 ${segment(activity === value)}`}
                >
                  {value === 'forms'
                    ? 'Formas'
                    : value === 'translation'
                      ? 'Traducción'
                      : 'Sonido -ed'}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="meta mb-2">Verbos por sesión</legend>
            <div className="flex gap-1 rounded-md bg-paper-sunken p-1">
              {[10, 20, 50].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={count === value}
                  onClick={() => update({ count: value })}
                  className={`flex-1 ${segment(count === value)}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        {activity === 'phonetics' && (
          <p className="mt-3 text-sm text-ink-soft">
            Solo regulares. La clasificación se conserva tal como aparece en el PDF.
          </p>
        )}

        <fieldset className="mt-7">
          <legend className="meta mb-2">Tipo de verbos</legend>
          <div className="border-t border-ink">
            {modes.map((verbMode, index) => {
              const unavailable = activity === 'phonetics' && verbMode.value !== 'regular'
              return (
                <label
                  key={verbMode.value}
                  className={`relative grid grid-cols-[28px_1fr_auto] items-center gap-x-3 border-b border-rule py-4 pl-3 has-[:checked]:border-l-3 has-[:checked]:border-l-ink ${unavailable ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <input
                    className="peer sr-only"
                    type="radio"
                    name="filter"
                    value={verbMode.value}
                    checked={filter === verbMode.value}
                    disabled={unavailable}
                    onChange={() => update({ filter: verbMode.value })}
                  />
                  <span className={`meta ${unavailable ? 'opacity-50' : ''}`}>0{index + 1}</span>
                  <span
                    className={`font-display text-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-pen-blue ${unavailable ? 'opacity-50' : ''}`}
                  >
                    <span className={filter === verbMode.value ? 'bg-marker' : ''}>
                      {verbMode.title}
                    </span>
                  </span>
                  <span className={`meta ${unavailable ? 'opacity-50' : ''}`}>
                    {
                      verbs.filter(
                        (verb) => verbMode.value === 'mixed' || verb.type === verbMode.value,
                      ).length
                    }
                  </span>
                  <span className="col-start-2 col-end-4 mt-1 text-sm text-ink-soft">
                    {unavailable
                      ? 'No disponible con Sonido -ed: solo regulares.'
                      : verbMode.description}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        <p role="status" className="mt-4 text-sm text-ink-soft">
          {available
            ? `${Math.min(available, count)} verbos en esta sesión${available < count ? ' (todos los disponibles)' : ''}.`
            : mode === 'review'
              ? 'No hay errores pendientes con estos filtros.'
              : 'No hay revisiones pendientes con estos filtros.'}
        </p>
        <p className="mt-2 text-sm text-ink-soft lg:hidden">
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
      </div>
    </form>
  )
}
