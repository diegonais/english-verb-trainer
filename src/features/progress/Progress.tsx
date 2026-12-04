import { useEffect, useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { Panel } from '../../components/ui/Panel'
import { mastery, progressSummary, type Progress as ProgressData } from '../../lib/progress'
import { verbs } from '../../lib/verbs'

export function Progress({ progress, onBack }: { progress: ProgressData; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const summary = progressSummary(progress, verbs)
  const back = (
    <div className="action-footer">
      <Button onClick={onBack}>Volver al inicio</Button>
    </div>
  )
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 2xl:gap-24">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <p className="meta">Guardado en este dispositivo</p>
        <h1 ref={heading} tabIndex={-1} className="mt-4 font-display text-4xl">
          Tu progreso
        </h1>
        <Panel className="mt-6">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {Object.entries({
              'Sesiones completadas': progress.sessions,
              'Verbos respondidos': summary.attempts,
              Aciertos: summary.correct,
              Errores: summary.incorrect,
              'Porcentaje de aciertos': summary.accuracy + '%',
            }).map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col-reverse gap-1 last:col-span-2 last:border-t last:border-rule last:pt-4"
              >
                <dt className="text-sm text-ink-soft">{label}</dt>
                <dd className="font-display text-4xl">{value}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel className="mt-4">
          <h2 className="font-display text-2xl">Niveles de dominio</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Tres aciertos consecutivos: aprendido. Un error reinicia la racha. El nivel corresponde
            a los ejercicios respondidos de cada verbo.
          </p>
          <dl className="mt-3 divide-y divide-rule">
            {Object.entries(summary.levels).map(([level, count]) => (
              <div key={level} className="flex justify-between py-3">
                <dt>{level}</dt>
                <dd className="font-display text-xl">{count}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <div className="hidden lg:block">{back}</div>
      </div>
      <div>
        <h2 className="mt-8 font-display text-2xl lg:mt-0">Verbos practicados</h2>
        {!summary.attempts && (
          <p className="mt-4 rounded-md border border-dashed border-rule-strong bg-sheet p-6 text-ink-soft">
            Completa una sesión para registrar tu progreso.
          </p>
        )}
        <ul className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
          {verbs
            .filter((verb) => progress.verbs[verb.id])
            .map((verb) => {
              const entry = progress.verbs[verb.id]
              return (
                <li key={verb.id} className="rounded-md border border-rule bg-sheet p-4">
                  <p className="font-display text-2xl">
                    {verb.baseForm}{' '}
                    <span className="meta">
                      {verb.type === 'regular' ? 'Regular' : 'Irregular'} · #{verb.id}
                    </span>
                  </p>
                  <p className={entry.lastCorrect ? 'text-pen-green' : 'text-pen-red'}>
                    {mastery(entry)} · {entry.streak} aciertos consecutivos
                  </p>
                  <p className="mt-1 text-sm text-ink-soft">
                    {entry.correct}/{entry.attempts} aciertos · Revisión:{' '}
                    {new Date(entry.dueAt).toLocaleDateString('es')}
                  </p>
                </li>
              )
            })}
        </ul>
        <div className="lg:hidden">{back}</div>
      </div>
    </div>
  )
}
