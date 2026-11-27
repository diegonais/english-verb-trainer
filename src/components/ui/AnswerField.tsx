import { useEffect, useRef } from 'react'
import { fieldLabels, type AnswerField as Field } from '../../lib/validation'
import type { FieldResult } from '../../lib/practice'

export function AnswerField({
  field,
  value,
  onChange,
  result,
  variants,
  focus,
}: {
  field: Field
  value: string
  onChange: (value: string) => void
  result?: FieldResult
  variants: string[]
  focus: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (focus && !result) input.current?.focus()
  }, [focus, result])
  return (
    <div className="group border-t border-rule py-4">
      <label htmlFor={field} className="meta flex flex-wrap items-center justify-between gap-2">
        <span className={result ? '' : 'group-focus-within:bg-marker'}>{fieldLabels[field]}</span>
        {result && (
          <span className={result.correct ? 'text-pen-green' : 'text-pen-red'}>
            {result.correct ? '✓ Correcto' : '✕ Revisa'}
          </span>
        )}
      </label>
      <input
        ref={input}
        id={field}
        name={field}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        readOnly={Boolean(result)}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-invalid={result ? !result.correct : undefined}
        aria-describedby={result ? field + '-solution' : undefined}
        className={`mt-2 min-h-11 w-full min-w-0 border-b bg-transparent font-display text-2xl italic outline-none focus:border-b-2 focus:border-pen-blue md:text-3xl ${result ? (result.correct ? 'border-pen-green text-pen-green' : 'border-pen-red text-pen-red line-through') : 'border-rule-strong text-pen-blue'}`}
      />
      {result && (
        <p
          id={field + '-solution'}
          className={`mt-2 font-display text-xl break-words italic ${result.correct ? 'text-pen-green' : 'text-pen-red'}`}
        >
          Solución: {variants.join(' / ')}
        </p>
      )}
    </div>
  )
}
