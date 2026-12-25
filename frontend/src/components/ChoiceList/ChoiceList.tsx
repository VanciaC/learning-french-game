import type { SeriesExercise } from '../../types/Series'

type ChoiceListProps = {
  exercise: SeriesExercise
  /** Des réponses courtes tiennent côte à côte. */
  isCompact: boolean
  disabled: boolean
  onAnswer: (choice: string) => void
}

function getChoiceClass({ solution, answer }: SeriesExercise, choice: string): string {
  if (choice === solution) return 'choice choice-correct'
  if (choice === answer) return 'choice choice-wrong'

  return 'choice'
}

function ChoiceList({ exercise, isCompact, disabled, onAnswer }: ChoiceListProps) {
  return (
    <div className={isCompact ? 'exercise-choices' : 'exercise-choices exercise-choices-long'} role="group" aria-label="Réponses">
      {exercise.choices.map((choice) => (
        <button
          key={choice}
          type="button"
          className={getChoiceClass(exercise, choice)}
          disabled={disabled}
          onClick={() => onAnswer(choice)}
        >
          {choice}
        </button>
      ))}
    </div>
  )
}

export default ChoiceList
