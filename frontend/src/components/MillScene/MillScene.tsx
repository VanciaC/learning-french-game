import type { SceneProps } from '../../exercises/ExerciseGame'
import './MillScene.css'

const SACKS = 6

/** Une bonne réponse fait tourner les ailes et remplit un sac. Une erreur arrête tout, et le sac se perce. */
function MillScene({ exercises }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null)
  const isTurning = answered.at(-1)?.correct === true

  return (
    <div
      className="mill-scene"
      role="img"
      aria-label={`Le moulin : ${answered.length} sacs moulus sur ${exercises.length || SACKS}`}
    >
      <div className="mill-ground">
        <span className={isTurning ? 'mill-sails mill-sails-turning' : 'mill-sails'} />
        {exercises.map(({ id, correct }, index) => correct !== null && (
          <span key={id} className={correct ? 'mill-sack' : 'mill-torn'} style={{ left: `${6 + index * 15.5}%` }} />
        ))}
      </div>
    </div>
  )
}

export default MillScene
