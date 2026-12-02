import { useState } from 'react'
import { searchVerbs, type CatalogFilter } from '../../lib/catalog'
import { verbs } from '../../lib/verbs'
import { speakableBaseForm } from '../../lib/voice'
import { useSpeech } from '../../components/ui/useSpeech'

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

  return (
    <section aria-labelledby="catalog-title">
      <button type="button" onClick={onBack} className="min-h-11 text-pen-blue underline">
        Volver a Inicio
      </button>
      <h1 id="catalog-title" className="mt-4 font-display text-4xl md:text-5xl">
        Listado de verbos
      </h1>
      <p className="mt-3 text-ink-soft">
        Consulta las formas y traducciones del material de clase antes de practicar.
      </p>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-8">
        <div className="mt-6">
          <label htmlFor="verb-search" className="meta block">
            Buscar verbo, conjugación o traducción
          </label>
          <input
            id="verb-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-2 min-h-12 w-full rounded-sm border border-rule-strong bg-sheet px-3 text-base text-pen-blue"
            placeholder="Buscar verbo, conjugación o traducción…"
          />
          <button
            type="button"
            onClick={() => setQuery('')}
            disabled={!query}
            className="min-h-11 text-pen-blue underline disabled:text-ink-soft disabled:no-underline"
          >
            Limpiar búsqueda
          </button>
        </div>
        <fieldset className="mt-3 lg:mt-6">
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
        {matches.length} de {verbs.length} registros
      </p>
      {!speech.available && (
        <p className="mb-3 text-sm text-ink-soft">
          No hay una voz inglesa disponible en este navegador; la pronunciación no se muestra.
        </p>
      )}
      {speech.error && (
        <p role="status" className="mb-3 text-sm text-pen-red">
          {speech.error}
        </p>
      )}
      {matches.length ? (
        <table className="catalog-table w-full border-collapse text-left">
          <caption className="sr-only">
            Conjugaciones y traducciones literales del PDF de clase
          </caption>
          <thead className="meta">
            <tr>
              {[
                'Infinitivo',
                'Pasado simple',
                'Participio pasado',
                'Español',
                'Tipo / sonido -ed',
                ...(speech.available ? ['Pronunciación'] : []),
              ].map((label) => (
                <th key={label} scope="col" className="px-3 py-3 font-normal">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matches.map((verb) => (
              <tr key={verb.id} className="border-t border-rule">
                {[
                  ['Infinitivo', verb.baseForm],
                  ['Pasado simple', verb.simplePast.join(' / ')],
                  ['Participio pasado', verb.pastParticiple.join(' / ')],
                  ['Español', verb.translations.join(' / ')],
                ].map(([label, value]) => (
                  <td
                    key={label}
                    className="px-3 py-2 align-top font-display text-xl wrap-anywhere"
                  >
                    <span className="meta mb-1 block md:hidden">{label}</span>
                    {value}
                  </td>
                ))}
                <td className="px-3 py-2 align-top text-sm">
                  <span className="meta mb-1 block md:hidden">Tipo / sonido -ed</span>
                  <span className="font-mono">
                    {verb.type === 'regular' ? 'Regular' : 'Irregular'}
                    {verb.edSound && <span className="mt-1 block">{verb.edSound}</span>}
                  </span>
                </td>
                {speech.available && (
                  <td className="px-3 py-2 align-top">
                    <button
                      type="button"
                      onClick={() =>
                        speech.speak([
                          speakableBaseForm(verb.baseForm),
                          verb.simplePast.join(', '),
                          verb.pastParticiple.join(', '),
                        ])
                      }
                      aria-label={`Escuchar ${verb.baseForm}, ${verb.simplePast.join(' / ')}, ${verb.pastParticiple.join(' / ')}`}
                      className="min-h-11 text-sm underline"
                    >
                      Escuchar
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="border-t border-rule py-6">
          No hay verbos que coincidan con tu búsqueda. Limpia el buscador o cambia el tipo de
          verbos.
        </p>
      )}
    </section>
  )
}
