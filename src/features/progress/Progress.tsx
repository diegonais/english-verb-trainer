import { useEffect, useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { mastery, progressSummary, type Progress as ProgressData } from '../../lib/progress'
import { verbs } from '../../lib/verbs'

export function Progress({ progress, onBack }: { progress: ProgressData; onBack: () => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const summary = progressSummary(progress, verbs)
  return (
    <>
      <p className="meta">Guardado en este dispositivo</p>
      <h1 ref={heading} tabIndex={-1} className="mt-4 font-display text-4xl">
        Tu progreso
      </h1>
      <dl className="mt-6 divide-y divide-rule border-y border-rule">
        {Object.entries({
          'Sesiones completadas': progress.sessions,
          'Verbos respondidos': summary.attempts,
          Aciertos: summary.correct,
          Errores: summary.incorrect,
          'Porcentaje de aciertos': summary.accuracy + '%',
        }).map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 py-3">
            <dt className="text-ink-soft">{label}</dt>
            <dd className="font-display text-2xl">{value}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-8 font-display text-2xl">Niveles de dominio</h2>
      <p className="mt-2 text-sm text-ink-soft">
        Tres aciertos consecutivos: aprendido. Un error reinicia la racha. El nivel corresponde a
        los ejercicios respondidos de cada verbo.
      </p>
      <dl className="mt-3 divide-y divide-rule">
        {Object.entries(summary.levels).map(([level, count]) => (
          <div key={level} className="flex justify-between py-3">
            <dt>{level}</dt>
            <dd className="font-mono">{count}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mt-8 font-display text-2xl">Verbos practicados</h2>
      {!summary.attempts && (
        <p className="mt-2 text-ink-soft">Completa una sesión para registrar tu progreso.</p>
      )}
      <ul className="mt-3">
        {verbs
          .filter((verb) => progress.verbs[verb.id])
          .map((verb) => {
            const entry = progress.verbs[verb.id]
            return (
              <li key={verb.id} className="border-b border-rule py-3">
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
      <div className="action-footer">
        <Button onClick={onBack}>Volver al inicio</Button>
      </div>
    </>
  )
}
