import { getCorrectedSentence } from '../../exercises/sentence'
import type { SeriesExercise } from '../../types/Series'
import Explanation from '../Explanation/Explanation'
import './CorrectionCard.css'

type CorrectionCardProps = {
  exercise: SeriesExercise
  position: number
}

/** Une question corrigée. Tout ce qui la concerne tient dans son cadre. */
function CorrectionCard({ exercise, position }: CorrectionCardProps) {
  const { sentence, answer, solution, correct } = exercise
  const isGap = sentence.includes('___')

  return (
    <li className={correct ? 'correction-card correction-right' : 'correction-card correction-wrong'}>
      <h4>
        Question {position}
        <span>{correct ? '✓ Juste' : '✗ Raté'}</span>
      </h4>
      <p>{isGap ? getCorrectedSentence(sentence, solution ?? '') : sentence.replaceAll('*', '')}</p>
      <dl>
        {!correct && (
          <div className="correction-given">
            <dt>Ta réponse</dt>
            <dd>{answer}</dd>
          </div>
        )}
        <div className="correction-expected">
          <dt>{correct ? 'Ta réponse' : 'La bonne réponse'}</dt>
          <dd>{solution}</dd>
        </div>
      </dl>
      <Explanation exercise={exercise} />
    </li>
  )
}

export default CorrectionCard
