import { useEffect, useRef, useState } from 'react'
import { Home } from './features/home/Home'
import { Practice } from './features/practice/Practice'
import { Results } from './features/results/Results'
import {
  createPractice,
  type Exercise,
  type ExerciseResult,
  type PracticeSettings,
} from './lib/practice'
import { verbs } from './lib/verbs'

export function App() {
  const [screen, setScreen] = useState<'home' | 'practice' | 'results'>('home')
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [results, setResults] = useState<ExerciseResult[]>([])
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (screen === 'home') main.current?.focus()
  }, [screen])
  function start(settings: PracticeSettings) {
    setExercises(createPractice(verbs, settings))
    setResults([])
    setScreen('practice')
  }
  return (
    <main
      ref={main}
      tabIndex={-1}
      className="mx-auto min-h-dvh max-w-xl px-5 pt-6 pb-32 md:px-8 md:pt-10 md:pb-12"
    >
      <header className="mb-8 border-b border-rule pb-4">
        <p className="font-display text-xl italic">
          Verb Trainer <span className="ml-2 font-mono text-xs text-ink-soft not-italic">EVT</span>
        </p>
      </header>
      {screen === 'home' && <Home onStart={start} />}
      {screen === 'practice' && (
        <Practice
          exercises={exercises}
          onExit={() => setScreen('home')}
          onFinish={(completed) => {
            setResults(completed)
            setScreen('results')
          }}
        />
      )}
      {screen === 'results' && <Results results={results} onRestart={() => setScreen('home')} />}
    </main>
  )
}
