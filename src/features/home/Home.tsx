import { useState } from 'react'
import { Button } from '../../components/ui/Button'
import { verbs } from '../../lib/verbs'
import type { PracticeSettings } from '../../lib/practice'

const modes = [
  { value: 'irregular', title: 'Irregulares', description: 'Las formas que hay que memorizar.' },
  { value: 'regular', title: 'Regulares', description: 'Practica las formas con terminación -ed.' },
  { value: 'mixed', title: 'Mixto', description: 'Todo el listado, en orden aleatorio.' },
] as const

export function Home({ onStart }: { onStart: (settings: PracticeSettings) => void }) {
  const [filter, setFilter] = useState<PracticeSettings['filter']>('irregular')
  const [count, setCount] = useState(10)
  const [activity, setActivity] = useState<PracticeSettings['activity']>('forms')

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onStart({ filter, count, activity })
      }}
    >
      <p className="meta">223 verbos · 154 irregulares · 69 regulares</p>
      <h1 className="mt-4 font-display text-4xl leading-tight md:text-5xl">
        ¿Qué <em>practicamos</em> hoy?
      </h1>
      <fieldset className="mt-7 border-t border-ink">
        <legend className="sr-only">Tipo de verbos</legend>
        {modes.map((mode, index) => (
          <label
            key={mode.value}
            className="relative grid cursor-pointer grid-cols-[28px_1fr_auto] items-center gap-x-3 border-b border-rule py-4 pl-3 has-[:checked]:border-l-3 has-[:checked]:border-l-ink"
          >
            <input
              className="peer sr-only"
              type="radio"
              name="filter"
              value={mode.value}
              checked={filter === mode.value}
              onChange={() => setFilter(mode.value)}
            />
            <span className="meta">0{index + 1}</span>
            <span className="font-display text-2xl peer-focus-visible:outline-2 peer-focus-visible:outline-pen-blue">
              <span className={filter === mode.value ? 'bg-marker' : ''}>{mode.title}</span>
            </span>
            <span className="meta">
              {verbs.filter((verb) => mode.value === 'mixed' || verb.type === mode.value).length}
            </span>
            <span className="col-start-2 col-end-4 mt-1 text-sm text-ink-soft">
              {mode.description}
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="mt-6">
        <legend className="meta mb-2">Practicar</legend>
        <div className="flex gap-1 rounded-md bg-paper-sunken p-1">
          {(['forms', 'translation'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={activity === value}
              onClick={() => setActivity(value)}
              className={`min-h-11 flex-1 rounded-sm px-3 ${activity === value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
            >
              {value === 'forms' ? 'Formas' : 'Traducción'}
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
              onClick={() => setCount(value)}
              className={`min-h-11 flex-1 rounded-sm ${count === value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
            >
              {value}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="action-footer">
        <Button type="submit">
          Empezar sesión <span className="ml-3 hidden font-mono text-xs md:inline">Enter</span>
        </Button>
      </div>
    </form>
  )
}
