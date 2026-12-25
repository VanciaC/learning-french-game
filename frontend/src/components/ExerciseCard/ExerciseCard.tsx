import type { SeriesExercise } from '../../types/Series'
import Explanation from '../Explanation/Explanation'
import './ExerciseCard.css'

type ExerciseCardProps = {
  exercise: SeriesExercise
  position: number
  total: number
  isSpoken: boolean
  busy: boolean
  onAnswer: (choice: string) => void
  onNext: () => void
}

function getChoiceClass(exercise: SeriesExercise, choice: string): string {
  if (choice === exercise.solution) return 'choice choice-correct'
  if (choice === exercise.answer) return 'choice choice-wrong'

  return 'choice'
}

function ExerciseCard({ exercise, position, total, isSpoken, busy, onAnswer, onNext }: ExerciseCardProps) {
  const isAnswered = exercise.answer !== null
  const [before, after] = exercise.sentence.split('___')

  return (
    <section className="exercise">
      <p className="exercise-position">Phrase {position} sur {total}</p>

      <p className={isSpoken ? 'exercise-sentence exercise-spoken' : 'exercise-sentence'}>
        {before}
        {isAnswered ? <strong>{exercise.solution}</strong> : <span className="exercise-gap" role="img" aria-label="mot à trouver" />}
        {after}
      </p>

      <div className="exercise-choices" role="group" aria-label="Réponses">
        {exercise.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={getChoiceClass(exercise, choice)}
            disabled={busy || isAnswered}
            onClick={() => onAnswer(choice)}
          >
            {choice}
          </button>
        ))}
      </div>

      <div aria-live="polite">
        {isAnswered && (
          <div className="exercise-correction">
            <h3>{exercise.correct ? 'Bien vu !' : `C’était « ${exercise.solution} »`}</h3>
            <Explanation exercise={exercise} />
            <button type="button" className="main-button" onClick={onNext}>
              {position === total ? 'Voir le résultat' : 'Phrase suivante'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default ExerciseCard
