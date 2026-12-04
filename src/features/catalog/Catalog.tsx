import { useState } from 'react'
import { searchVerbs, type CatalogFilter } from '../../lib/catalog'
import { verbs } from '../../lib/verbs'
import { pronunciationPlan, type SpokenSegment } from '../../lib/voice'
import { useSpeech } from '../../components/ui/useSpeech'
import { SecondaryButton } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'

const filters = [
  { value: 'all', label: 'Todos', count: 223 },
  { value: 'regular', label: 'Regulares', count: 69 },
  { value: 'irregular', label: 'Irregulares', count: 154 },
] as const

export function Catalog({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<CatalogFilter>('all')
  const matches = searchVerbs(verbs, query, filter)
  const speech = useSpeech()
  // Row being read aloud and the index of the word currently spoken.
  const [playing, setPlaying] = useState<{ id: number; word: number | null } | null>(null)

  function listen(id: number, words: Parameters<typeof speech.speakWords>[0]) {
    if (playing?.id === id) {
      speech.stop()
      setPlaying(null)
      return
    }
    setPlaying({ id, word: null })
    speech.speakWords(words, (word) =>
      setPlaying((current) =>
        word === null ? (current?.id === id ? null : current) : { id, word },
      ),
    )
  }

  return (
    <section aria-labelledby="catalog-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 id="catalog-title" className="font-display text-4xl md:text-5xl">
            Listado de verbos
          </h1>
          <p className="mt-3 text-ink-soft">
            Consulta las formas y traducciones del material de clase antes de practicar.
          </p>
        </div>
        <SecondaryButton icon="arrow-left" onClick={onBack}>
          Volver a Inicio
        </SecondaryButton>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-8">
        <div className="mt-6">
          <label htmlFor="verb-search" className="meta block">
            Buscar verbo, conjugación o traducción
          </label>
          <div className="mt-2 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-soft"
              />
              <input
                id="verb-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="min-h-12 w-full rounded-sm border border-rule-strong bg-sheet pr-3 pl-11 text-base text-pen-blue focus:border-pen-blue"
                placeholder="Ej.: go, went, quemar"
              />
            </div>
            <SecondaryButton
              icon="close"
              onClick={() => setQuery('')}
              disabled={!query}
              className="min-h-12"
            >
              Limpiar
            </SecondaryButton>
          </div>
        </div>
        <fieldset className="mt-4 lg:mt-6">
          <legend className="meta mb-2">Tipo de verbos</legend>
          <div className="flex gap-1 rounded-md bg-paper-sunken p-1 lg:w-md">
            {filters.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter === option.value}
                onClick={() => setFilter(option.value)}
                className={`min-h-11 flex-1 rounded-sm px-1 text-sm ${filter === option.value ? 'bg-ink text-paper' : 'text-ink-soft'}`}
              >
                {option.label} ({option.count})
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <p role="status" className="meta mt-5 mb-3">
        {matches.length} {matches.length === 1 ? 'verbo' : 'verbos'}
      </p>
      {!speech.available && (
        <p className="mb-3 rounded-sm bg-paper-sunken px-4 py-3 text-sm text-ink-soft">
          No hay una voz inglesa disponible en este navegador; la pronunciación no se muestra.
        </p>
      )}
      {speech.error && (
        <p role="status" className="mb-3 text-sm text-pen-red">
          {speech.error}
        </p>
      )}
      {matches.length ? (
        <div className="overflow-hidden rounded-md border border-rule bg-sheet">
          <table className="catalog-table w-full border-collapse text-left">
            <caption className="sr-only">
              Conjugaciones y traducciones literales del PDF de clase
            </caption>
            <thead className="meta bg-paper-sunken">
              <tr>
                {[
                  'Infinitivo',
                  'Pasado simple',
                  'Participio pasado',
                  'Español',
                  'Tipo / sonido -ed',
                  ...(speech.available ? ['Pronunciación'] : []),
                ].map((label) => (
                  <th key={label} scope="col" className="px-4 py-3 font-normal">
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matches.map((verb) => {
                const plan = pronunciationPlan([
                  verb.baseForm,
                  verb.simplePast.join(' / '),
                  verb.pastParticiple.join(' / '),
                ])
                const active = playing?.id === verb.id ? playing.word : null
                return (
                  <tr
                    key={verb.id}
                    className={`border-t border-rule transition-colors duration-150 ease-pen ${playing?.id === verb.id ? 'bg-paper' : 'hover:bg-paper'}`}
                  >
                    {(
                      [
                        ['Infinitivo', plan.fields[0]],
                        ['Pasado simple', plan.fields[1]],
                        ['Participio pasado', plan.fields[2]],
                        ['Español', [{ text: verb.translations.join(' / ') }]],
                      ] satisfies [string, SpokenSegment[]][]
                    ).map(([label, segments]) => (
                      <td
                        key={label}
                        className="px-4 py-3 align-top font-display text-xl wrap-anywhere"
                      >
                        <span className="meta mb-1 block md:hidden">{label}</span>
                        {segments.map((segment, index) =>
                          segment.word !== undefined && segment.word === active ? (
                            <mark
                              key={index}
                              className="bg-marker text-ink underline decoration-2 underline-offset-4"
                            >
                              {segment.text}
                            </mark>
                          ) : (
                            segment.text
                          ),
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3 align-top text-sm">
                      <span className="meta mb-1 block md:hidden">Tipo / sonido -ed</span>
                      <span className="flex flex-wrap gap-1.5">
                        <span className="meta rounded-sm bg-paper-sunken px-2 py-1">
                          {verb.type === 'regular' ? 'Regular' : 'Irregular'}
                        </span>
                        {verb.edSound && (
                          <span className="rounded-sm bg-paper-sunken px-2 py-1 font-mono text-xs text-ink">
                            {verb.edSound}
                          </span>
                        )}
                      </span>
                    </td>
                    {speech.available && (
                      <td className="px-4 py-3 align-top">
                        <SecondaryButton
                          icon={playing?.id === verb.id ? 'stop' : 'play'}
                          onClick={() => listen(verb.id, plan.words)}
                          aria-label={
                            playing?.id === verb.id
                              ? `Detener ${verb.baseForm}`
                              : `Escuchar ${verb.baseForm}, ${verb.simplePast.join(' / ')}, ${verb.pastParticiple.join(' / ')}`
                          }
                          className={`w-full sm:w-auto ${playing?.id === verb.id ? 'border-ink' : ''}`}
                        >
                          {playing?.id === verb.id ? 'Detener' : 'Escuchar'}
                        </SecondaryButton>
                      </td>
                    )}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="rounded-md border border-rule bg-sheet p-6">
          No hay verbos que coincidan con tu búsqueda. Limpia el buscador o cambia el tipo de
          verbos.
        </p>
      )}
    </section>
  )
}
