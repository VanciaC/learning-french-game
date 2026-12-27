import type { LearnedWord } from '../../exercises/learnedWord'
import { useNotebook } from '../../notebook/NotebookContext'
import { getWords } from '../../dictionary/text'
import './KeepWordButton.css'

type KeepWordButtonProps = {
  word: LearnedWord
  /** À côté d'un autre bouton, le mot suffit. */
  isShort?: boolean
}

/** Après une correction : garder le mot travaillé, sans avoir à le sélectionner. */
function KeepWordButton({ word, isShort = false }: KeepWordButtonProps) {
  const { words, pick } = useNotebook()
  const { text, sentence } = word
  const isKept = words?.some((kept) => kept.context === sentence || getWords(kept.text).join(' ') === getWords(text).join(' '))

  if (isKept) return <span className="keep-word-done">{isShort ? `✓ ${text}` : `✓ « ${text} » est dans ton carnet`}</span>

  return (
    <button
      type="button"
      className={isShort ? 'keep-word keep-word-short' : 'keep-word'}
      aria-label={isShort ? `Garder « ${text} »` : undefined}
      onClick={() => pick({ ...word, isSecret: false })}
    >
      {isShort ? text : `Garder « ${text} » dans mon carnet`}
    </button>
  )
}

export default KeepWordButton
