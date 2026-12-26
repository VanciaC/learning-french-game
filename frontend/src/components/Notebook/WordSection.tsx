import { useRef, useState } from 'react'
import { filterWords, type WordFilter } from '../../notebook/wordFilter'
import { useNotebook } from '../../notebook/NotebookContext'
import RoomLayout from '../RoomLayout/RoomLayout'
import WordBook from '../WordBook/WordBook'
import WordList from '../WordList/WordList'

/** Les mots gardés : un livre à feuilleter, et à côté, la liste pour s'y retrouver. */
function WordSection({ isNight }: { isNight: boolean }) {
  const { words, error } = useNotebook()
  const [filter, setFilter] = useState<WordFilter>('all')
  const [search, setSearch] = useState('')
  const [position, setPosition] = useState(0)
  const bookRef = useRef<HTMLDivElement>(null)

  const shown = filterWords(words ?? [], filter, search)
  // Un mot qui change de liste laisse sa place au suivant.
  const current = Math.min(position, Math.max(0, shown.length - 1))

  function show(next: WordFilter, text: string) {
    setFilter(next)
    setSearch(text)
    setPosition(0)
  }

  /** Sur un téléphone, le livre est au-dessus de la liste : on remonte pour le lire. */
  function openPage(next: number) {
    setPosition(next)
    bookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <RoomLayout
      title="Mots enregistrés"
      placeId="workshop"
      isNight={isNight}
      room={<WordBook ref={bookRef} words={shown} hasWords={(words?.length ?? 0) > 0} position={current} onTurn={setPosition} />}
    >
      {error && <p role="alert">{error}</p>}
      {words && <WordList words={words} shown={shown} filter={filter} search={search} position={current} onFilter={show} onOpen={openPage} />}
    </RoomLayout>
  )
}

export default WordSection
