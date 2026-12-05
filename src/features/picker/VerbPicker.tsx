import { useState } from 'react'
import { searchVerbs, updateSelection, type CatalogFilter } from '../../lib/catalog'
import { verbs } from '../../lib/verbs'
import { Button, SecondaryButton } from '../../components/ui/Button'
import { Icon } from '../../components/ui/Icon'

const filters = [
  { value: 'all', label: 'Todos', count: 223 },
  { value: 'regular', label: 'Regulares', count: 69 },
  { value: 'irregular', label: 'Irregulares', count: 154 },
] as const

export function VerbPicker({
  selected,
  onChange,
  onBack,
}: {
  selected: readonly number[]
  onChange: (selected: number[]) => void
  onBack: () => void
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<CatalogFilter>('all')
  const matches = searchVerbs(verbs, query, filter)
  const chosen = new Set(selected)
  const visibleIds = matches.map((verb) => verb.id)
  const allVisibleChosen = visibleIds.length > 0 && visibleIds.every((id) => chosen.has(id))

  return (
    <section aria-labelledby="picker-title">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h1 id="picker-title" className="font-display text-4xl md:text-5xl">
            Elegir verbos
          </h1>
          <p className="mt-3 text-ink-soft">
            Marca los verbos que quieres practicar. La selección se guarda en este dispositivo.
          </p>
        </div>
        <SecondaryButton icon="arrow-left" onClick={onBack}>
          Volver a Inicio
        </SecondaryButton>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-8">
        <div className="mt-6">
          <label htmlFor="picker-search" className="meta block">
            Buscar verbo, conjugación o traducción
          </label>
          <div className="mt-2 flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Icon
                name="search"
                className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-ink-soft"
              />
              <input
                id="picker-search"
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

      <div className="mt-5 mb-3 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="meta">
          {selected.length} {selected.length === 1 ? 'elegido' : 'elegidos'} · {matches.length}{' '}
          {matches.length === 1 ? 'visible' : 'visibles'}
        </p>
        <div className="flex flex-wrap gap-2">
          <SecondaryButton
            icon="check"
            disabled={allVisibleChosen}
            onClick={() => onChange(updateSelection(selected, visibleIds, true))}
          >
            Elegir los visibles
          </SecondaryButton>
          <SecondaryButton icon="close" disabled={!selected.length} onClick={() => onChange([])}>
            Quitar todos
          </SecondaryButton>
        </div>
      </div>

      {matches.length ? (
        <fieldset>
          <legend className="sr-only">Verbos para practicar</legend>
          <ul className="grid overflow-hidden rounded-md border border-rule bg-sheet sm:grid-cols-2 xl:grid-cols-3">
            {matches.map((verb) => {
              const checked = chosen.has(verb.id)
              return (
                <li key={verb.id} className="border-b border-rule sm:border-r">
                  <label
                    className={`flex min-h-16 cursor-pointer items-start gap-3 px-4 py-3 transition-colors duration-150 ease-pen hover:bg-paper ${checked ? 'border-l-3 border-l-ink pl-[calc(1rem-3px)]' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onChange(updateSelection(selected, [verb.id], !checked))}
                      className="mt-1 size-5 shrink-0 accent-ink"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl leading-tight wrap-anywhere">
                        <span className={checked ? 'bg-marker' : ''}>{verb.baseForm}</span>
                      </span>
                      <span className="mt-1 block text-sm wrap-anywhere text-ink-soft">
                        {verb.simplePast.join(' / ')} · {verb.pastParticiple.join(' / ')} ·{' '}
                        {verb.translations.join(' / ')}
                      </span>
                    </span>
                    <span className="meta shrink-0 rounded-sm bg-paper-sunken px-2 py-1">
                      {verb.type === 'regular' ? 'Regular' : 'Irregular'}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
        </fieldset>
      ) : (
        <p className="rounded-md border border-rule bg-sheet p-6">
          No hay verbos que coincidan con tu búsqueda. Limpia el buscador o cambia el tipo de
          verbos.
        </p>
      )}
      <div className="action-footer md:max-w-sm">
        <Button type="button" onClick={onBack}>
          Listo · {selected.length} {selected.length === 1 ? 'verbo' : 'verbos'}
        </Button>
      </div>
    </section>
  )
}
