import { createContext, useContext } from 'react'
import type { NewWord, SavedWord } from '../types/SavedWord'
import type { PlaceId } from '../village/places'

/** Un mot touché dans le jeu. */
export type PickedText = {
  text: string
  sentence: string
  /** La question attend encore sa réponse : montrer la définition la donnerait. */
  isSecret: boolean
  /** L'explication du jeu, quand le mot vient d'une correction. */
  lesson?: string
  /** Sa nature, quand le jeu la connaît déjà. */
  nature?: string | null
  /** Le lieu de l'exercice : au champ et à l'académie, ce n'est pas celui de la page. */
  place?: PlaceId
}

export type Notebook = {
  /** null tant que les mots ne sont pas chargés. */
  words: SavedWord[] | null
  error: string | null
  isOpen: boolean
  open: () => void
  close: () => void
  /** Le mot dont la fiche est ouverte. */
  picked: PickedText | null
  pick: (picked: PickedText | null) => void
  save: (word: NewWord) => Promise<void>
  update: (word: SavedWord) => Promise<void>
  remove: (id: number) => Promise<void>
}

const doNothing = async () => {}

/** Sans NotebookProvider, un carnet vide : les composants s'affichent quand même dans les tests. */
export const NotebookContext = createContext<Notebook>({
  words: null,
  error: null,
  isOpen: false,
  open: () => {},
  close: () => {},
  picked: null,
  pick: () => {},
  save: doNothing,
  update: doNothing,
  remove: doNothing,
})

export const useNotebook = () => useContext(NotebookContext)
