import type { LearnedWord } from '../../exercises/learnedWord'
import { useNotebook } from '../../notebook/NotebookContext'
import { getWords } from '../../dictionary/text'
import './KeepWordButton.css'

/** Après une correction : garder le mot travaillé, sans avoir à le sélectionner. */
function KeepWordButton({ text, sentence, lesson }: LearnedWord) {
  const { words, pick } = useNotebook()
  const isKept = words?.some((word) => word.context === sentence || getWords(word.text).join(' ') === getWords(text).join(' '))

  if (isKept) return <p className="keep-word-done">✓ Dans ton carnet</p>

  return (
    <button type="button" className="keep-word" onClick={() => pick({ text, sentence, isSecret: false, lesson })}>
      Garder « {text} » dans mon carnet
    </button>
  )
}

export default KeepWordButton
