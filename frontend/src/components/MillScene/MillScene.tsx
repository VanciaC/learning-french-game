import type { SceneProps } from '../../exercises/ExerciseGame'
import EssaySheet from '../EssaySheet/EssaySheet'
import './MillScene.css'

const SACKS = 6

/** Une bonne réponse fait tourner les ailes et remplit un sac. Une erreur arrête tout, et le sac se perce. */
function MillScene({ exercises, document }: SceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null)
  const isTurning = answered.at(-1)?.correct === true
  // Avec un sujet d'essai, le moulin se pousse à gauche pour laisser la place à la feuille.
  const spacing = document ? 6.5 : 15.5
  const start = document ? 25 : 6

  return (
    <div className={document ? 'mill-scene mill-writing' : 'mill-scene'}>
      <div
        className="mill-ground"
        role="img"
        aria-label={`Le moulin : ${answered.length} sacs moulus sur ${exercises.length || SACKS}`}
      >
        <span className={isTurning ? 'mill-sails mill-sails-turning' : 'mill-sails'} />
        {exercises.map(({ id, correct }, index) => correct !== null && (
          <span key={id} className={correct ? 'mill-sack' : 'mill-torn'} style={{ left: `${start + index * spacing}%` }} />
        ))}
      </div>
      {document && <EssaySheet subject={document} exercises={exercises} />}
    </div>
  )
}

export default MillScene
