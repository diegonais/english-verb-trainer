import { getVerbsByType, verbs } from './lib/verbs'

// Phase 1 placeholder: confirms tokens, fonts and dataset are wired. Replaced in phase 2.
export function App() {
  const irregularCount = getVerbsByType('irregular').length
  const regularCount = getVerbsByType('regular').length

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center px-5 py-12 md:px-8">
      <p className="font-mono text-[11px] tracking-[0.14em] text-ink-soft uppercase">
        {verbs.length} verbos · {irregularCount} irregulares · {regularCount} regulares
      </p>
      <h1 className="mt-3 font-display text-5xl leading-none font-medium tracking-tight md:text-7xl">
        Verb <em className="text-ink-soft">Trainer</em>
      </h1>
      <p className="mt-4 text-ink-soft">Base del proyecto lista. La práctica llega en la fase 2.</p>
    </main>
  )
}
