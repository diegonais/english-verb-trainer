import { useEffect, useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { summarizeResults, type ExerciseResult } from '../../lib/practice'
import { fieldLabels, solutions } from '../../lib/validation'

export function Results({
  results,
  onRestart,
}: {
  results: ExerciseResult[]
  onRestart: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const summary = summarizeResults(results)
  return (
    <>
      <p className="meta">Sesión terminada</p>
      <h1 ref={heading} tabIndex={-1} className="mt-4 font-display text-4xl md:text-5xl">
        Tu práctica de hoy
      </h1>
      <p className="mt-8 font-display text-8xl">
        {summary.correct}
        <span className="text-4xl text-ink-soft">/{summary.total}</span>
      </p>
      <p className="mt-3 text-ink-soft">Verbos con todas las respuestas correctas.</p>
      <dl className="mt-6 grid grid-cols-2 border-y border-rule py-4">
        <div>
          <dt className="meta">Aciertos</dt>
          <dd className="font-display text-3xl text-pen-green">{summary.correct}</dd>
        </div>
        <div className="border-l border-rule pl-5">
          <dt className="meta">Errores</dt>
          <dd className="font-display text-3xl text-pen-red">{summary.incorrect}</dd>
        </div>
      </dl>
      <h2 className="mt-8 font-display text-2xl">
        {summary.incorrect ? 'Para revisar' : 'Todo correcto'}
      </h2>
      {!summary.incorrect && (
        <p className="mt-2 text-ink-soft">Has completado todos los verbos de esta sesión.</p>
      )}
      <ul className="mt-3">
        {results
          .filter((result) => !result.correct)
          .map(({ exercise, fields }) => (
            <li key={exercise.verb.id} className="border-b border-rule py-4">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-2xl">{exercise.verb.baseForm}</span>
                <span className="meta">Pág. {exercise.verb.sourcePage}</span>
              </p>
              {fields
                .filter((field) => !field.correct)
                .map(({ field, answer }) => (
                  <p key={field} className="mt-2 text-sm break-words">
                    {fieldLabels[field]}:{' '}
                    <s className="text-pen-red">{answer || 'Sin respuesta'}</s>
                    <span className="font-display text-xl text-pen-red">
                      {' '}
                      → {solutions(exercise.verb, field).join(' / ')}
                    </span>
                  </p>
                ))}
            </li>
          ))}
      </ul>
      <div className="action-footer">
        <Button onClick={onRestart}>Nueva sesión</Button>
      </div>
    </>
  )
}
