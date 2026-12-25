import type { CSSProperties } from 'react'
import type { SeriesExercise } from '../../types/Series'
import type { SceneProps } from '../../exercises/ExerciseGame'
import './StageScene.css'

const AUDIENCE = 6

function getMood(exercise: SeriesExercise | undefined): string {
  if (!exercise || exercise.correct === null) return 'waiting'

  return exercise.correct ? 'clapping' : 'asleep'
}

/** Chaque réponse s'adresse à une personne du public : juste, elle applaudit. Fausse, elle s'endort. */
function StageScene({ exercises }: SceneProps) {
  const clapping = exercises.filter(({ correct }) => correct).length

  return (
    <div
      className="stage-scene"
      role="img"
      aria-label={`L’estrade : ${clapping} personnes sur ${exercises.length || AUDIENCE} applaudissent`}
    >
      {Array.from({ length: AUDIENCE }, (_, index) => (
        <span
          key={index}
          className={`spectator spectator-${getMood(exercises[index])}`}
          style={{ '--seat': index } as CSSProperties}
        />
      ))}
    </div>
  )
}

export default StageScene
