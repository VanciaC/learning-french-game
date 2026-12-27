import type { LearnedWord } from '../../exercises/learnedWord'
import KeepWordButton from './KeepWordButton'

/** Ce qu'une correction propose de garder : le mot de la phrase, puis les autres réponses. */
function KeepWords({ words }: { words: LearnedWord[] }) {
  const [main, ...others] = words

  if (!main) return <p className="keep-word-hint">Pour garder un mot, sélectionne-le : au doigt, appuie longtemps dessus.</p>

  return (
    <div className="keep-words">
      <KeepWordButton word={main} />
      {others.length > 0 && (
        <div className="keep-words-others" role="group" aria-label="Garder une autre réponse">
          <span>Ou garder :</span>
          {others.map((word) => <KeepWordButton key={word.text} word={word} isShort />)}
        </div>
      )}
    </div>
  )
}

export default KeepWords
