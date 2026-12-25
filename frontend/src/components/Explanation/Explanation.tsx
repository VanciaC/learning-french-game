import type { SeriesExercise } from '../../types/Series'
import './Explanation.css'

type ExplanationProps = {
  exercise: SeriesExercise
}

/** Le dictionnaire de l'Académie d'abord. Certains mots familiers n'y sont pas : on les vérifie au CNRS. */
function getSourceName(source: string): string {
  return source.includes('cnrtl.fr') ? 'le Trésor de la langue française (CNRS)' : 'le dictionnaire de l’Académie française'
}

/** L'explication d'une phrase : verte si la réponse était juste, orange sinon. */
function Explanation({ exercise }: ExplanationProps) {
  return (
    <div className={exercise.correct ? 'explanation explanation-correct' : 'explanation explanation-wrong'}>
      <p>{exercise.explanation}</p>
      {exercise.source && (
        <a href={exercise.source} target="_blank" rel="noreferrer">
          Vérifier dans {getSourceName(exercise.source)} ↗
        </a>
      )}
    </div>
  )
}

export default Explanation
