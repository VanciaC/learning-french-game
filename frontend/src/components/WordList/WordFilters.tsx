import { filterWords, isFiltering, listPlaces, NO_FILTER, type WordFilter, type WordKind, type WordState } from '../../notebook/wordFilter'
import type { SavedWord } from '../../types/SavedWord'
import { getPlace, type PlaceId } from '../../village/places'
import FilterRow from './FilterRow'

const KINDS: { id: WordKind | null; name: string }[] = [
  { id: null, name: 'Tout' },
  { id: 'vocabulary', name: 'Vocabulaire' },
  { id: 'expression', name: 'Expressions' },
  { id: 'connector', name: 'Connecteurs' },
]

const STATES: { id: WordState | null; name: string }[] = [
  { id: null, name: 'Tous' },
  { id: 'review', name: 'À revoir' },
  { id: 'known', name: 'Sus' },
]

type WordFiltersProps = {
  words: SavedWord[]
  filter: WordFilter
  onChange: (filter: WordFilter) => void
}

/** Les filtres se combinent. Chaque bouton annonce combien de mots il montrera. */
function WordFilters({ words, filter, onChange }: WordFiltersProps) {
  const places = listPlaces(words)
  const count = (change: Partial<WordFilter>) => filterWords(words, { ...filter, ...change }).length

  return (
    <div className="word-filters">
      <FilterRow
        label="Vocabulaire, expressions ou connecteurs"
        options={KINDS.map((option) => ({ ...option, count: count({ kind: option.id }) }))}
        selectedId={filter.kind}
        onSelect={(kind) => onChange({ ...filter, kind })}
      />
      <FilterRow
        label="À revoir ou sus"
        options={STATES.map((option) => ({ ...option, count: count({ state: option.id }) }))}
        selectedId={filter.state}
        onSelect={(state) => onChange({ ...filter, state })}
      />
      {places.length > 0 && (
        <label className="word-place">
          Rencontrés
          <select value={filter.place ?? ''} onChange={(event) => onChange({ ...filter, place: (event.target.value || null) as PlaceId | null })}>
            <option value="">partout ({count({ place: null })})</option>
            {places.map((place) => <option key={place} value={place}>{getPlace(place).name} ({count({ place })})</option>)}
          </select>
        </label>
      )}
      {isFiltering(filter) && (
        <button type="button" className="word-filters-reset" onClick={() => onChange(NO_FILTER)}>Effacer les filtres</button>
      )}
    </div>
  )
}

export default WordFilters
