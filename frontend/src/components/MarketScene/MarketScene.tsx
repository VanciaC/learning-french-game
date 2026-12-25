import type { CSSProperties } from 'react'
import type { SceneProps } from '../../exercises/ExerciseGame'
import type { SeriesExercise } from '../../types/Series'
import './MarketScene.css'

const CLIENTS = 6
/** Les quatre premiers dessins parlent un français soigné, les deux derniers sont des copines. */
const FORMAL_CLIENTS = 4
const FRIENDS = 2

function isCasual(exercise: SeriesExercise): boolean {
  return exercise.theme === 'everyday'
}

function getFace(exercise: SeriesExercise, index: number): number {
  return isCasual(exercise) ? FORMAL_CLIENTS + (index % FRIENDS) : index % FORMAL_CLIENTS
}

function getPosition(exercise: SeriesExercise, current: SeriesExercise | null): string {
  if (exercise.id === current?.id) return isCasual(exercise) ? 'client-at-orange' : 'client-at-blue'

  return exercise.answer === null ? 'client-waiting' : 'client-served'
}

/** Chaque phrase est un client : il attend son tour, se fait servir, puis repart avec son panier. */
function MarketScene({ exercises, current }: SceneProps) {
  const served = exercises.filter(({ answer }) => answer !== null).length

  return (
    <div className="market-scene" role="img" aria-label={`Le marché : ${served} sur ${exercises.length || CLIENTS} clients servis`}>
      <div className="market-ground">
        <span className="market-sign market-sign-blue">Mots du DALF</span>
        <span className="market-sign market-sign-orange">Entre amis</span>
        <span className={`market-seller ${current && isCasual(current) ? 'market-seller-orange' : 'market-seller-blue'}`} />

        {exercises.map((exercise, index) => (
          <span
            key={exercise.id}
            className={`client ${getPosition(exercise, current)}`}
            style={{ '--index': index } as CSSProperties}
          >
            <span className="client-body" style={{ backgroundPositionX: `${getFace(exercise, index) * 20}%` }} />
            {exercise.correct === true && <span className="client-basket" />}
            {exercise.correct === false && <span className="client-splat" />}
          </span>
        ))}
      </div>
    </div>
  )
}

export default MarketScene
