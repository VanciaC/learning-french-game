import type { SeriesExercise } from '../../types/Series'
import './LibraryShelves.css'

const BOOKS = 6

/** L'étagère se remplit : un livre debout par bonne réponse, un livre couché par erreur. */
function LibraryShelves({ exercises }: { exercises: SeriesExercise[] }) {
  const answered = exercises.filter(({ answer }) => answer !== null).length

  return (
    <div
      className="library-shelves"
      role="img"
      aria-label={`L’étagère : ${answered} livres rangés sur ${exercises.length || BOOKS}`}
    >
      {exercises.map(({ id, correct }, index) => correct !== null && (
        <span
          key={id}
          className={correct ? 'library-book' : 'library-fallen'}
          style={{ left: `${30.9 + index * 6.56}%`, backgroundPositionX: `${index * 20}%` }}
        />
      ))}
      <span className="library-cat" />
    </div>
  )
}

export default LibraryShelves
