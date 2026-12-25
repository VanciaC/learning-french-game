import type { CSSProperties } from 'react'
import type { SceneProps } from '../../exercises/ExerciseGame'
import type { SeriesExercise } from '../../types/Series'
import { getQuestions } from '../../exercises/listening'
import ExerciseDocument from '../ExerciseDocument/ExerciseDocument'
import './FieldScene.css'

const COLUMNS = 3

function getPlant({ correct }: SeriesExercise): string {
  if (correct === null) return 'sprout'

  return correct ? 'harvest' : 'weed'
}

/** Une pousse par erreur : bien corrigée, elle donne une récolte. Sinon, l'herbe reste. */
function FieldScene({ exercises, current, document }: SceneProps) {
  const harvested = exercises.filter(({ correct }) => correct).length

  return (
    <div className="field-scene">
      <div className="field-ground" role="img" aria-label={`Le champ : ${harvested} récoltes sur ${exercises.length}`}>
        {exercises.map((exercise, index) => (
          <span
            key={exercise.id}
            className={`field-plant field-${getPlant(exercise)}`}
            style={{ '--column': index % COLUMNS, '--row': Math.floor(index / COLUMNS), '--crop': index } as CSSProperties}
          />
        ))}
      </div>

      {current && document && (
        <div className="field-document">
          <ExerciseDocument place={current.place} document={document} questions={getQuestions(exercises, document)} isKnown />
        </div>
      )}
    </div>
  )
}

export default FieldScene
