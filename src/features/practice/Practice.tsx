import { useEffect, useRef, useState } from 'react'
import { Button, SecondaryButton } from '../../components/ui/Button'
import { Panel } from '../../components/ui/Panel'
import { Sheet } from '../../components/ui/Sheet'
import { AnswerField } from '../../components/ui/AnswerField'
import { Pronunciation } from '../../components/ui/Pronunciation'
import { evaluateExercise, type Exercise, type ExerciseResult } from '../../lib/practice'
import { fieldLabels, solutions, type AnswerField as Field } from '../../lib/validation'

export function Practice({
  exercises,
  onFinish,
  onExit,
  exam = false,
}: {
  exercises: Exercise[]
  onFinish: (results: ExerciseResult[]) => void
  onExit: () => void
  exam?: boolean
}) {
  const [results, setResults] = useState<ExerciseResult[]>([])
  const [answers, setAnswers] = useState<Partial<Record<Field, string>>>({})
  const [checked, setChecked] = useState<ExerciseResult>()
  const nextButton = useRef<HTMLButtonElement>(null)
  const exercise = exercises[results.length]
  const { verb, hidden } = exercise
  const title = hidden.includes('baseForm') ? verb.translations.join(' / ') : verb.baseForm
  const titleSize =
    title.length <= 6
      ? 'text-6xl md:text-8xl'
      : title.length <= 10
        ? 'text-5xl md:text-7xl'
        : 'text-4xl md:text-6xl'
  useEffect(() => {
    if (checked) nextButton.current?.focus()
  }, [checked])
  const correctSoFar = results.filter((result) => result.correct).length
  const tally = (
    <div
      className="flex flex-wrap gap-1"
      aria-label={`${results.length} ejercicios completados de ${exercises.length}`}
    >
      {exercises.map((item, index) => (
        <span
          key={item.verb.id}
          aria-hidden="true"
          className={`h-5 w-1 ${index === results.length ? (checked && !exam ? (checked.correct ? 'bg-pen-green' : 'bg-pen-red') : 'bg-marker outline outline-ink') : index < results.length ? (exam ? 'bg-ink' : results[index].correct ? 'bg-pen-green' : 'bg-pen-red') : 'bg-rule-strong'}`}
        />
      ))}
    </div>
  )
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_17rem] lg:gap-14 2xl:grid-cols-[minmax(0,1fr)_20rem] 2xl:gap-20">
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <SecondaryButton icon="arrow-left" onClick={onExit}>
            Salir de la sesión
          </SecondaryButton>
          <p className="meta lg:hidden">
            Ejercicio {results.length + 1} / {exercises.length}
          </p>
        </div>
        <div className="mb-6 lg:hidden">{tally}</div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (exam) {
              const completed = [...results, evaluateExercise(exercise, answers)]
              if (completed.length === exercises.length) {
                onFinish(completed)
                return
              }
              setResults(completed)
              setAnswers({})
              window.scrollTo(0, 0)
              return
            }
            if (!checked) {
              setChecked(evaluateExercise(exercise, answers))
              return
            }
            const completed = [...results, checked]
            if (completed.length === exercises.length) {
              onFinish(completed)
              return
            }
            setResults(completed)
            setAnswers({})
            setChecked(undefined)
            window.scrollTo(0, 0)
          }}
        >
          <Sheet>
            <div className="flex flex-wrap gap-2">
              <span className="meta rounded-sm bg-paper-sunken px-2 py-1">
                {verb.type === 'regular' ? 'Regular' : 'Irregular'}
              </span>
              <span className="meta rounded-sm bg-paper-sunken px-2 py-1">
                Pág. {verb.sourcePage}
              </span>
            </div>
            <h1
              className={`mt-6 mb-3 font-display leading-tight font-medium tracking-tight break-words ${titleSize}`}
            >
              {title}
            </h1>
            <p className="mb-6 text-sm text-ink-soft">
              {hidden.includes('edSound')
                ? 'Elige el sonido de la terminación -ed según el PDF.'
                : hidden.includes('translations')
                  ? 'Escribe un significado en español.'
                  : hidden.includes('baseForm') && hidden.length === 1
                    ? 'Escribe la forma base en inglés.'
                    : 'Completa las formas que faltan.'}
            </p>
            <div key={verb.id} className="xl:grid xl:grid-cols-2 xl:gap-x-10">
              {(
                ['baseForm', 'simplePast', 'pastParticiple', 'translations', 'edSound'] as const
              ).map((field) => {
                if (field === 'edSound' && !hidden.includes(field)) return null
                if (hidden.includes(field))
                  return (
                    <AnswerField
                      key={field}
                      field={field}
                      value={answers[field] ?? ''}
                      onChange={(value) =>
                        setAnswers((previous) => ({ ...previous, [field]: value }))
                      }
                      result={checked?.fields.find((result) => result.field === field)}
                      variants={solutions(verb, field)}
                      focus={field === hidden[0]}
                    />
                  )
                // Do not reveal conjugations when translating into English.
                if (hidden.length === 1 && hidden[0] === 'baseForm' && field !== 'translations')
                  return null
                if (
                  (field === 'baseForm' && title === verb.baseForm) ||
                  (field === 'translations' && hidden.includes('baseForm'))
                )
                  return null
                return (
                  <div key={field} className="border-t border-rule py-4">
                    <p className="meta">{fieldLabels[field]}</p>
                    <p className="mt-2 font-display text-2xl break-words">
                      {solutions(verb, field).join(' / ')}
                    </p>
                  </div>
                )
              })}
            </div>
          </Sheet>
          {checked && !exam && <Pronunciation verb={verb} />}
          <p
            role="status"
            aria-live="polite"
            className={`mt-4 flex min-h-12 items-center gap-2 rounded-sm px-4 py-2 text-sm ${checked && !exam ? (checked.correct ? 'bg-pen-green-wash text-pen-green' : 'bg-pen-red-wash text-pen-red') : 'bg-paper-sunken text-ink-soft'}`}
          >
            {exam
              ? 'Las respuestas se corregirán al terminar el examen.'
              : checked
                ? checked.correct
                  ? '✓ Todas las respuestas son correctas.'
                  : 'Revisa las soluciones antes de continuar.'
                : 'Se acepta cualquiera de las variantes del PDF.'}
          </p>
          <div className="action-footer">
            <Button ref={nextButton} type="submit">
              {exam
                ? results.length + 1 === exercises.length
                  ? 'Terminar examen'
                  : 'Guardar y seguir'
                : checked
                  ? results.length + 1 === exercises.length
                    ? 'Ver resultados'
                    : 'Siguiente'
                  : 'Comprobar'}
              <span className="ml-3 hidden font-mono text-xs md:inline">Enter</span>
            </Button>
          </div>
        </form>
      </div>
      <aside
        aria-label="Sesión"
        className="hidden lg:sticky lg:top-10 lg:flex lg:flex-col lg:gap-4 lg:self-start lg:pt-16"
      >
        <Panel>
          <p className="meta">Ejercicio</p>
          <p className="mt-1 font-display text-4xl">
            {results.length + 1}
            <span className="text-2xl text-ink-soft"> / {exercises.length}</span>
          </p>
          <div className="mt-4">{tally}</div>
          <dl className="mt-6 divide-y divide-rule border-t border-rule">
            {exam ? (
              <div className="py-3">
                <dt className="meta">Examen</dt>
                <dd className="mt-1 text-sm text-ink-soft">
                  {results.length} respuestas guardadas. La corrección llega al terminar.
                </dd>
              </div>
            ) : (
              <>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="meta">Aciertos</dt>
                  <dd className="font-display text-2xl text-pen-green">{correctSoFar}</dd>
                </div>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="meta">Errores</dt>
                  <dd className="font-display text-2xl text-pen-red">
                    {results.length - correctSoFar}
                  </dd>
                </div>
              </>
            )}
          </dl>
        </Panel>
        <Panel title="Teclado">
          <dl className="space-y-3 text-sm text-ink-soft">
            <div className="flex gap-3">
              <dt className="w-16 shrink-0">
                <kbd className="rounded-sm border border-rule-strong bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">
                  Enter
                </kbd>
              </dt>
              <dd>{exam ? 'Guardar y seguir' : 'Comprobar y pasar al siguiente'}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-16 shrink-0">
                <kbd className="rounded-sm border border-rule-strong bg-paper px-1.5 py-0.5 font-mono text-xs text-ink">
                  Tab
                </kbd>
              </dt>
              <dd>Ir al siguiente campo</dd>
            </div>
          </dl>
        </Panel>
      </aside>
    </div>
  )
}
