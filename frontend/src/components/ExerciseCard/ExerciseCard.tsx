import { parseSentence } from '../../exercises/sentence'
import type { SeriesExercise } from '../../types/Series'
import { getPlace } from '../../village/places'
import Explanation from '../Explanation/Explanation'
import './ExerciseCard.css'

type ExerciseCardProps = {
  exercise: SeriesExercise
  position: number
  total: number
  isSpoken: boolean
  /** La série mélange plusieurs lieux : on dit d'où vient la question. */
  showsPlace: boolean
  busy: boolean
  onAnswer: (choice: string) => void
  onNext: () => void
}

function getChoiceClass(exercise: SeriesExercise, choice: string): string {
  if (choice === exercise.solution) return 'choice choice-correct'
  if (choice === exercise.answer) return 'choice choice-wrong'

  return 'choice'
}

function ExerciseCard({ exercise, position, total, isSpoken, showsPlace, busy, onAnswer, onNext }: ExerciseCardProps) {
  const isAnswered = exercise.answer !== null
  const { before, expression, hasGap, after } = parseSentence(exercise.sentence)

  return (
    <section className="exercise">
      <p className="exercise-position">
        Question {position} sur {total}
        {showsPlace && ` · ${getPlace(exercise.place).name}`}
      </p>

      <p className={isSpoken ? 'exercise-sentence exercise-spoken' : 'exercise-sentence'}>
        {before}
        {expression && <strong>{expression}</strong>}
        {hasGap && isAnswered && <strong>{exercise.solution}</strong>}
        {hasGap && !isAnswered && <span className="exercise-gap" role="img" aria-label="mot à trouver" />}
        {after}
      </p>

      {expression && <p>Que veut dire l’expression soulignée ?</p>}

      <div className={hasGap ? 'exercise-choices' : 'exercise-choices exercise-choices-long'} role="group" aria-label="Réponses">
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
              {position === total ? 'Voir le résultat' : 'Question suivante'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default ExerciseCard
