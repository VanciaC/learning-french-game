import type { SeriesExercise } from '../../types/Series'
import './Explanation.css'

type ExplanationProps = {
  exercise: SeriesExercise
}

/** Un mot renvoie à sa page de dictionnaire, une règle à celle de l’Académie. Le thème d'un texte s'approfondit sur un site public. */
function getSourceLabel(source: string): string {
  if (source.includes('dictionnaire-academie.fr')) return 'Voir le mot dans le dictionnaire de l’Académie française'
  if (source.includes('academie-francaise.fr')) return 'Lire la règle sur le site de l’Académie française'
  if (source.includes('cnrtl.fr')) return 'Voir le mot dans le Trésor de la langue française (CNRS)'

  return `En savoir plus sur ce thème : ${new URL(source).hostname.replace('www.', '')}`
}

/** L'explication d'une phrase : verte si la réponse était juste, orange sinon. */
function Explanation({ exercise }: ExplanationProps) {
  return (
    <div className={exercise.correct ? 'explanation explanation-correct' : 'explanation explanation-wrong'}>
      <p>{exercise.explanation}</p>
      {exercise.source && (
        <a href={exercise.source} target="_blank" rel="noreferrer">
          {getSourceLabel(exercise.source)} ↗
        </a>
      )}
    </div>
  )
}

export default Explanation
