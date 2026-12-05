import { useEffect, useRef, useState } from 'react'
import { Home } from './features/home/Home'
import { Catalog } from './features/catalog/Catalog'
import { VerbPicker } from './features/picker/VerbPicker'
import { Practice } from './features/practice/Practice'
import { Results } from './features/results/Results'
import { Progress } from './features/progress/Progress'
import { PwaStatus } from './features/pwa/PwaStatus'
import { SiteFooter } from './components/ui/SiteFooter'
import {
  defaultSettings,
  emptyProgress,
  isSettings,
  isProgress,
  practicePool,
  recordResults,
} from './lib/progress'
import { readStored, writeStored, storageKeys } from './lib/storage'
import {
  createPractice,
  type Exercise,
  type ExerciseResult,
  type PracticeSettings,
} from './lib/practice'
import { verbs } from './lib/verbs'

export function App() {
  const [screen, setScreen] = useState<
    'home' | 'practice' | 'results' | 'progress' | 'catalog' | 'picker'
  >('home')
  const [settings, setSettings] = useState(() =>
    readStored(storageKeys.preferences, defaultSettings, isSettings),
  )
  const [progress, setProgress] = useState(() =>
    readStored(storageKeys.progress, emptyProgress(), isProgress),
  )
  const [storageFailed, setStorageFailed] = useState(false)
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [results, setResults] = useState<ExerciseResult[]>([])
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    if (screen !== 'practice') main.current?.focus()
  }, [screen])
  function saveSettings(next: PracticeSettings) {
    setSettings(next)
    if (!writeStored(storageKeys.preferences, next)) setStorageFailed(true)
  }
  function start(selected: PracticeSettings) {
    const pool = practicePool(verbs, selected, progress, Date.now())
    if (!pool.length) return
    setExercises(createPractice(pool, selected))
    setResults([])
    setScreen('practice')
  }
  return (
    <main
      ref={main}
      tabIndex={-1}
      className="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pt-6 pb-32 md:max-w-3xl md:px-8 md:pt-10 md:pb-12 lg:max-w-6xl xl:max-w-7xl xl:px-12 2xl:max-w-[90rem]"
    >
      <header className="mb-8 border-b border-rule pb-4">
        <p className="font-display text-xl italic">
          Verb Trainer <span className="ml-2 font-mono text-xs text-ink-soft not-italic">EVT</span>
        </p>
      </header>
      <PwaStatus visible={screen === 'home'} />
      {storageFailed && (
        <p role="status" className="mb-4 border-l-2 border-pen-red pl-3 text-sm">
          No se pudieron guardar los datos. Puedes seguir practicando, pero los últimos cambios se
          perderán al cerrar o recargar.
        </p>
      )}
      {screen === 'home' && (
        <Home
          onStart={start}
          settings={settings}
          onSettingsChange={saveSettings}
          progress={progress}
          onProgress={() => setScreen('progress')}
          onCatalog={() => setScreen('catalog')}
          onPick={() => setScreen('picker')}
        />
      )}
      {screen === 'picker' && (
        <VerbPicker
          selected={settings.custom ?? []}
          onChange={(custom) => saveSettings({ ...settings, custom })}
          onBack={() => setScreen('home')}
        />
      )}
      {screen === 'progress' && <Progress progress={progress} onBack={() => setScreen('home')} />}
      {screen === 'catalog' && <Catalog onBack={() => setScreen('home')} />}
      {screen === 'practice' && (
        <Practice
          exercises={exercises}
          exam={settings.mode === 'exam'}
          onExit={() => setScreen('home')}
          onFinish={(completed) => {
            setResults(completed)
            const next = recordResults(progress, completed, Date.now())
            setProgress(next)
            if (!writeStored(storageKeys.progress, next)) setStorageFailed(true)
            setScreen('results')
          }}
        />
      )}
      {screen === 'results' && (
        <Results
          results={results}
          onRestart={() => setScreen('home')}
          onReview={() => {
            const failed = results
              .filter((result) => !result.correct)
              .map((result) => result.exercise)
            if (!failed.length) return
            const reviewSettings = { ...settings, mode: 'review' as const }
            saveSettings(reviewSettings)
            setExercises(failed)
            setResults([])
            setScreen('practice')
          }}
        />
      )}
      {screen !== 'practice' && <SiteFooter />}
    </main>
  )
}
