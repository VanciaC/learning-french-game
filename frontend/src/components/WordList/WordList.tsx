import { useNotebook } from '../../notebook/NotebookContext'
import { getKind, type WordFilter } from '../../notebook/wordFilter'
import type { SavedWord } from '../../types/SavedWord'
import WordFilters from './WordFilters'
import './WordList.css'

type WordListProps = {
  words: SavedWord[]
  /** Ceux que la recherche et les filtres laissent passer. */
  shown: SavedWord[]
  filter: WordFilter
  position: number
  onFilter: (filter: WordFilter) => void
  onOpen: (position: number) => void
}

function WordList({ words, shown, filter, position, onFilter, onOpen }: WordListProps) {
  const { pick } = useNotebook()
  const text = filter.search.trim()

  return (
    <div className="word-list">
      <label>
        Chercher ou ajouter un mot
        <input
          type="search"
          value={filter.search}
          maxLength={120}
          placeholder="pallier, broyer du noir…"
          onChange={(event) => onFilter({ ...filter, search: event.target.value })}
        />
      </label>
      {text && (
        <button type="button" className="word-add" onClick={() => pick({ text, sentence: text, isSecret: false })}>
          Chercher « {text} » dans le dictionnaire
        </button>
      )}

      {words.length > 0 && <WordFilters words={words} filter={filter} onChange={onFilter} />}

      {shown.length > 0 ? (
        <ul>
          {shown.map((word, index) => (
            <li key={word.id}>
              <button type="button" className={`word-${getKind(word)}`} aria-current={index === position} onClick={() => onOpen(index)}>
                <span>{word.text}</span>
                <small>{word.known ? '✓ su' : 'à revoir'}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        words.length > 0 && <p>Aucun mot avec ces filtres.</p>
      )}
    </div>
  )
}

export default WordList
