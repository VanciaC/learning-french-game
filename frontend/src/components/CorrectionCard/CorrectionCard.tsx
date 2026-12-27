import { getLearnedWords } from '../../exercises/learnedWord'
import { getCorrectedSentence } from '../../exercises/sentence'
import type { SeriesExercise } from '../../types/Series'
import ClaimButton from '../ClaimButton/ClaimButton'
import Explanation from '../Explanation/Explanation'
import IdeaList from '../IdeaList/IdeaList'
import KeepWords from '../KeepWordButton/KeepWords'
import './CorrectionCard.css'

type CorrectionCardProps = {
  exercise: SeriesExercise
  position: number
  busy: boolean
  onClaim: () => void
}

function getExpectedLabel({ correct, ideas }: SeriesExercise): string {
  if (ideas) return 'Une réponse possible'

  return correct ? 'Ta réponse' : 'La bonne réponse'
}

/** Une question corrigée. Tout ce qui la concerne tient dans son cadre. */
function CorrectionCard({ exercise, position, busy, onClaim }: CorrectionCardProps) {
  const { sentence, answer, solution, correct, ideas, ideasNeeded } = exercise
  const learned = getLearnedWords(exercise)
  const isGap = sentence.includes('___')

  return (
    <li data-place={exercise.place} className={correct ? 'correction-card correction-right' : 'correction-card correction-wrong'}>
      <h4>
        Question {position}
        <span>{correct ? '✓ Juste' : '✗ Raté'}</span>
      </h4>
      <p>{isGap ? getCorrectedSentence(sentence, solution ?? '') : sentence.replaceAll('*', '')}</p>
      <dl>
        {(!correct || ideas) && (
          <div className={ideas ? undefined : 'correction-given'}>
            <dt>Ta réponse</dt>
            <dd>{answer}</dd>
          </div>
        )}
        <div className="correction-expected">
          <dt>{getExpectedLabel(exercise)}</dt>
          <dd>{solution}</dd>
        </div>
      </dl>
      {ideas && ideasNeeded !== null && <IdeaList ideas={ideas} needed={ideasNeeded} />}
      {ideas && !correct && <ClaimButton busy={busy} onClaim={onClaim} />}
      <Explanation exercise={exercise} />
      {learned.length > 0 && <KeepWords words={learned} />}
    </li>
  )
}

export default CorrectionCard
