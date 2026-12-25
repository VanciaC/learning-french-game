import type { SeriesExercise } from '../../types/Series'
import './Explanation.css'

type ExplanationProps = {
  exercise: SeriesExercise
}

/** L'explication d'une phrase : verte si la réponse était juste, orange sinon. */
function Explanation({ exercise }: ExplanationProps) {
  return (
    <div className={exercise.correct ? 'explanation explanation-correct' : 'explanation explanation-wrong'}>
      <p>{exercise.explanation}</p>
      {exercise.source && (
        <a href={exercise.source} target="_blank" rel="noreferrer">
          Vérifier dans le dictionnaire de l’Académie française ↗
        </a>
      )}
    </div>
  )
}

export default Explanation
