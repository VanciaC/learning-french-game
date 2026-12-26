import type { Ref } from 'react'
import type { SavedWord } from '../../types/SavedWord'
import WordPages from './WordPages'
import './WordBook.css'

type WordBookProps = {
  words: SavedWord[]
  /** Faux tant que le carnet est vide : on explique alors comment le remplir. */
  hasWords: boolean
  position: number
  onTurn: (position: number) => void
  ref?: Ref<HTMLDivElement>
}

/** Un carnet ouvert, un mot par double page. Il tourne en rond : après le dernier, on revient au premier. */
function WordBook({ words, hasWords, position, onTurn, ref }: WordBookProps) {
  const word = words[position]
  const turn = (step: number) => onTurn((position + step + words.length) % words.length)

  return (
    <div className="word-book" ref={ref}>
      {word ? (
        <>
          <WordPages key={word.id} word={word} onReview={() => turn(1)} />
          <nav className="word-book-turn" aria-label="Tourner les pages">
            <button type="button" disabled={words.length < 2} onClick={() => turn(-1)}>
              <span aria-hidden="true">◄</span> <span>Précédent</span>
            </button>
            <p>{position + 1} / {words.length}</p>
            <button type="button" disabled={words.length < 2} onClick={() => turn(1)}>
              <span>Suivant</span> <span aria-hidden="true">►</span>
            </button>
          </nav>
        </>
      ) : (
        <div className="word-pages">
          <section className="word-page word-page-help">
            <h3>{hasWords ? 'Page blanche' : 'Ton carnet t’attend'}</h3>
            {hasWords ? <p>Aucun mot ne correspond. Change de liste, ou efface ta recherche.</p> : (
              <>
                <p>Un mot te résiste, n’importe où dans le jeu ?</p>
                <p>Sur un téléphone, <strong>appuie longtemps dessus</strong>. Sur un ordinateur, <strong>double-clique</strong>.</p>
                <p>Pour une expression, étire la sélection. Puis touche <strong>Garder</strong>.</p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}

export default WordBook
