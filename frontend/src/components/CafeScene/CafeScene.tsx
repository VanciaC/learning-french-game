import type { SceneProps } from '../../exercises/ExerciseGame'
import './CafeScene.css'

const TABLES = [0, 1, 2]
const SEATS = [0, 1]
const REGULARS = TABLES.length * SEATS.length

/** Chaque phrase est dite par un habitué. Une bonne réponse lui sert sa tasse, une erreur la renverse. */
function CafeScene({ exercises, current }: SceneProps) {
  const served = exercises.filter(({ answer }) => answer !== null).length
  const currentIndex = exercises.findIndex(({ id }) => id === current?.id)
  const heroPlace = currentIndex === -1 ? 'counter' : Math.floor(currentIndex / SEATS.length)

  return (
    <div className="cafe-scene" role="img" aria-label={`Le café : ${served} sur ${exercises.length || REGULARS} habitués servis`}>
      <div className="cafe-room">
        <span className="cafe-owner" />

        {TABLES.map((table) => (
          <div key={table} className={`cafe-table cafe-table-${table}`}>
            {SEATS.map((seat) => {
              const index = table * SEATS.length + seat

              return (
                <span key={seat} className={`regular regular-${seat}`} style={{ backgroundPositionX: `${index * 20}%` }}>
                  {index === currentIndex && <span className="regular-talk" />}
                </span>
              )
            })}
            <span className="cafe-tabletop" />
            {SEATS.map((seat) => {
              const correct = exercises[table * SEATS.length + seat]?.correct ?? null

              return correct !== null && <span key={seat} className={`${correct ? 'cafe-cup' : 'cafe-spill'} cafe-drink-${seat}`} />
            })}
          </div>
        ))}

        <span className={`cafe-hero cafe-hero-${heroPlace}`} />
      </div>
    </div>
  )
}

export default CafeScene
