import type { SeriesExercise } from '../../types/Series'
import './BridgeScene.css'

type BridgeSceneProps = {
  exercises: SeriesExercise[]
}

const SPANS = 6

/** Une réponse pose un morceau de pont : solide si elle est juste, rafistolé sinon. */
function BridgeScene({ exercises }: BridgeSceneProps) {
  const answered = exercises.filter(({ answer }) => answer !== null)
  const progress = exercises.length === 0 ? 0 : answered.length / exercises.length
  const isCrossed = progress === 1

  return (
    <div
      className="bridge-scene"
      role="img"
      aria-label={`Le pont : ${answered.length} morceaux posés sur ${exercises.length || SPANS}`}
    >
      {exercises.map(({ id, correct }, index) => (
        <span
          key={id}
          className={`bridge-span ${correct === null ? 'bridge-gap' : correct ? 'bridge-solid' : 'bridge-broken'}`}
          style={{ left: `${20 + (index / exercises.length) * 60}%`, width: `${60 / exercises.length}%` }}
        />
      ))}
      <span
        className="bridge-hero"
        style={{ left: isCrossed ? '91%' : `${progress === 0 ? 10 : 15 + progress * 60}%` }}
      />
    </div>
  )
}

export default BridgeScene
