import { useState } from 'react'
import { countWords, isBlankCopy } from '../../exercises/essay'
import type { SeriesExercise } from '../../types/Series'
import Explanation from '../Explanation/Explanation'
import './EssayReview.css'

type EssayReviewProps = {
  exercise: SeriesExercise
  busy: boolean
  onClaim: () => void
}

function getParagraphs(text: string | null): string[] {
  return (text ?? '').split(/\n+/).filter((paragraph) => paragraph.trim() !== '')
}

/** L'essai rendu, l'essai modèle, et la grille du DALF : la joueuse compare, coche, et se note elle-même. */
function EssayReview({ exercise, busy, onClaim }: EssayReviewProps) {
  const { sentence, answer, solution, correct, ideas, ideasNeeded, minWords } = exercise
  const [checked, setChecked] = useState<string[]>([])
  const isBlank = isBlankCopy(answer)
  const needed = ideasNeeded ?? 0
  const missing = needed - checked.length

  function toggle(label: string) {
    setChecked((labels) => (labels.includes(label) ? labels.filter((other) => other !== label) : [...labels, label]))
  }

  function getStatus(): string {
    if (correct) return '✓ Essai validé'

    return isBlank ? 'Copie blanche' : 'À toi de juger'
  }

  return (
    <li className={correct ? 'correction-card correction-right essay-review' : 'correction-card essay-review'}>
      <h4>
        L’essai
        <span>{getStatus()}</span>
      </h4>
      <p>{sentence}</p>

      <div className="essay-copies">
        <section>
          <h5>Ta copie{!isBlank && ` · ${countWords(answer ?? '')} mots sur ${minWords} demandés`}</h5>
          {getParagraphs(answer).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </section>
        <section className="essay-model">
          <h5>Un essai modèle</h5>
          {getParagraphs(solution).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </section>
      </div>
      <p>Tu as pu défendre l’avis contraire : le modèle montre une méthode, pas la seule bonne réponse.</p>

      {!isBlank && !correct && ideas && (
        <fieldset className="essay-grid">
          <legend>Relis ta copie, et coche ce que tu as réussi</legend>
          {ideas.map(({ label }) => (
            <label key={label}>
              <input type="checkbox" checked={checked.includes(label)} onChange={() => toggle(label)} /> {label}
            </label>
          ))}
          <button type="button" className="main-button" disabled={busy || missing > 0} onClick={onClaim}>Valider mon essai</button>
          <p aria-live="polite">
            {missing > 0
              ? `Il en faut ${needed} sur ${ideas.length}. Si tu n’y es pas, laisse comme ça : tu réécriras cet essai une autre fois.`
              : 'Tu peux valider : tes points et tes sous vont s’ajouter.'}
          </p>
        </fieldset>
      )}

      <Explanation exercise={exercise} />
    </li>
  )
}

export default EssayReview
