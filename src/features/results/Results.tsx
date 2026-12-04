import { useEffect, useRef } from 'react'
import { Button, SecondaryButton } from '../../components/ui/Button'
import { Panel } from '../../components/ui/Panel'
import { Pronunciation } from '../../components/ui/Pronunciation'
import { summarizeResults, type ExerciseResult } from '../../lib/practice'
import { fieldLabels, solutions } from '../../lib/validation'

export function Results({
  results,
  onRestart,
  onReview,
}: {
  results: ExerciseResult[]
  onRestart: () => void
  onReview: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const summary = summarizeResults(results)
  const actions = (
    <div className="action-footer">
      {summary.incorrect ? (
        <>
          <Button onClick={onReview}>Repasar {summary.incorrect} errores</Button>
          <SecondaryButton icon="refresh" onClick={onRestart} className="mt-2 min-h-12 w-full">
            Nueva sesión
          </SecondaryButton>
        </>
      ) : (
        <Button onClick={onRestart}>Nueva sesión</Button>
      )}
    </div>
  )
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 2xl:gap-24">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <p className="meta">Sesión terminada</p>
        <h1 ref={heading} tabIndex={-1} className="mt-4 font-display text-4xl md:text-5xl">
          Tu práctica de hoy
        </h1>
        <Panel className="mt-8">
          <p className="font-display text-8xl">
            {summary.correct}
            <span className="text-4xl text-ink-soft">/{summary.total}</span>
          </p>
          <p className="mt-3 text-ink-soft">Verbos con todas las respuestas correctas.</p>
          <dl className="mt-6 grid grid-cols-2 border-t border-rule pt-4">
            <div>
              <dt className="meta">Aciertos</dt>
              <dd className="font-display text-3xl text-pen-green">{summary.correct}</dd>
            </div>
            <div className="border-l border-rule pl-5">
              <dt className="meta">Errores</dt>
              <dd className="font-display text-3xl text-pen-red">{summary.incorrect}</dd>
            </div>
          </dl>
        </Panel>
        <div className="hidden lg:block">{actions}</div>
      </div>
      <div>
        <h2 className="mt-8 font-display text-2xl lg:mt-0">Respuestas de la sesión</h2>
        {!summary.incorrect && (
          <p className="mt-2 text-ink-soft">Has completado todos los verbos de esta sesión.</p>
        )}
        <ul className="mt-4 grid gap-3 2xl:grid-cols-2">
          {results.map(({ exercise, fields }) => (
            <li key={exercise.verb.id} className="rounded-md border border-rule bg-sheet p-5">
              <p className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-display text-2xl">{exercise.verb.baseForm}</span>
                <span className="meta">Pág. {exercise.verb.sourcePage}</span>
              </p>
              {fields.map(({ field, answer, correct }) => (
                <p key={field} className="mt-2 text-sm break-words">
                  {fieldLabels[field]}:{' '}
                  {correct ? (
                    <span className="text-pen-green">✓ {answer}</span>
                  ) : (
                    <s className="text-pen-red">{answer || 'Sin respuesta'}</s>
                  )}
                  <span
                    className={`font-display text-xl ${correct ? 'text-pen-green' : 'text-pen-red'}`}
                  >
                    {' '}
                    → {solutions(exercise.verb, field).join(' / ')}
                  </span>
                </p>
              ))}
              <Pronunciation verb={exercise.verb} />
            </li>
          ))}
        </ul>
        <div className="lg:hidden">{actions}</div>
      </div>
    </div>
  )
}
