import type { SavedWord } from '../../types/SavedWord'
import { useNotebook } from '../../notebook/NotebookContext'
import type { WordFilter } from '../../notebook/wordFilter'
import Tabs from '../Tabs/Tabs'
import './WordList.css'

type WordListProps = {
  words: SavedWord[]
  /** Ceux que la recherche et le filtre laissent passer. */
  shown: SavedWord[]
  filter: WordFilter
  search: string
  position: number
  onFilter: (filter: WordFilter, search: string) => void
  onOpen: (position: number) => void
}

function WordList({ words, shown, filter, search, position, onFilter, onOpen }: WordListProps) {
  const { pick } = useNotebook()
  const known = words.filter((word) => word.known).length
  const text = search.trim()
  const filters: { id: WordFilter; name: string }[] = [
    { id: 'all', name: `Tous ${words.length}` },
    { id: 'review', name: `À revoir ${words.length - known}` },
    { id: 'known', name: `Sus ${known}` },
  ]

  return (
    <div className="word-list">
      <label>
        Chercher ou ajouter un mot
        <input type="search" value={search} maxLength={120} placeholder="pallier, broyer du noir…" onChange={(event) => onFilter(filter, event.target.value)} />
      </label>
      {text && (
        <button type="button" className="word-add" onClick={() => pick({ text, sentence: text, isSecret: false })}>
          Chercher « {text} » dans le dictionnaire
        </button>
      )}

      <Tabs label="Mots à montrer" options={filters} selectedId={filter} onSelect={(next) => onFilter(next, search)} />

      {shown.length > 0 ? (
        <ul>
          {shown.map((word, index) => (
            <li key={word.id}>
              <button type="button" aria-current={index === position} onClick={() => onOpen(index)}>
                <span>{word.text}</span>
                <small>{word.known ? '✓ su' : 'à revoir'}</small>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        words.length > 0 && <p>Aucun mot ici pour l’instant.</p>
      )}
    </div>
  )
}

export default WordList
